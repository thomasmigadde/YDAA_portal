import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api/api'
import { ListStatus, PublicFooter, PublicHeader, useApiList } from './ReferenceScreens'

function formatMembershipFee(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return `UGX ${value}`
  return `UGX ${new Intl.NumberFormat('en-UG', { maximumFractionDigits: 0 }).format(amount)}`
}

export function MembershipApplicationScreen() {
  const [searchParams] = useSearchParams()
  const initialCategory = searchParams.get('category') || ''
  const categories = useApiList('/api/membership-categories/')
  const applications = useApiList('/api/membership-applications/')
  const [categoryId, setCategoryId] = useState(initialCategory)
  const [account, setAccount] = useState(null)
  const [profileError, setProfileError] = useState('')
  const [application, setApplication] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [studentProof, setStudentProof] = useState(null)

  const requiresLogin = applications.error.toLowerCase().includes('credentials')
  const needsProfile = applications.error.toLowerCase().includes('complete your account profile')
  const applicationReturnTo = `/membership/apply?category=${categoryId}`
  const selectedCategory = categories.items.find(
    (category) => category.category_id === Number(categoryId),
  )
  const hasOpenApplication = applications.items.some(
    (item) => ['submitted', 'approved', 'more_information'].includes(item.status),
  )

  useEffect(() => {
    let active = true
    api.get('/api/me/')
      .then((result) => {
        if (active) setAccount(result.user)
      })
      .catch((requestError) => {
        if (!active || requestError.message.toLowerCase().includes('credentials')) return
        setProfileError(requestError.message)
      })

    return () => {
      active = false
    }
  }, [])

  async function submitApplication(event) {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')
    try {
      const formData = new FormData()
      formData.append('category_id', categoryId)
      if (studentProof) formData.append('student_proof', studentProof)

      const result = await api.post('/api/membership-applications/', formData)
      setApplication(result)
      setMessage('Your membership application has been submitted.')
    } catch (requestError) {
      setMessage(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  function handleProofChange(event) {
    const file = event.target.files?.[0] || null
    if (file && file.size > 5 * 1024 * 1024) {
      setMessage('Your proof document must be 5 MB or less.')
      event.target.value = ''
      setStudentProof(null)
      return
    }
    setMessage('')
    setStudentProof(file)
  }

  return (
    <div className="rs-site rs-programmes-site rs-membership-apply-site">
      <PublicHeader
        activePath="/membership"
        memberUser={account}
        memberMode={Boolean(account)}
      />
      <main className="rs-section rs-membership-apply-page">
        <div className="rs-membership-apply-layout">
          <aside className="rs-membership-steps-card">
            <div className="rs-membership-steps-art" aria-hidden="true">
              <span />
            </div>
            <div className="rs-membership-steps-content">
              <h2>Four steps to your card</h2>
              <ol>
                <li className={account ? 'is-complete' : 'is-current'}>
                  <span aria-hidden="true">{account ? '✓' : '1'}</span>
                  <strong>Create your account</strong>
                </li>
                <li
                  className={account ? 'is-current' : ''}
                  aria-current={account ? 'step' : undefined}
                >
                  <span aria-hidden="true">2</span>
                  <strong>Send your application</strong>
                </li>
                <li>
                  <span aria-hidden="true">3</span>
                  <strong>YDAA reviews it</strong>
                </li>
                <li>
                  <span aria-hidden="true">4</span>
                  <strong>Pay and get your card</strong>
                </li>
              </ol>
            </div>
          </aside>

          <section className="rs-membership-apply-panel">
            <h1>Apply for membership</h1>
            <p className="rs-membership-apply-intro">
              Choose the membership that fits you and send your application for review.
            </p>

            {applications.loading && <p role="status">Checking your account...</p>}
            {profileError && <p className="rs-membership-apply-error" role="alert">{profileError}</p>}

            {requiresLogin && (
              <div className="rs-membership-apply-notice">
                <p>Sign in or create an account to submit an application.</p>
                <div className="rs-membership-apply-actions">
                  <Link to="/login" state={{ from: applicationReturnTo }}>Sign in</Link>
                  <Link to="/register" state={{ from: applicationReturnTo }}>Create account</Link>
                </div>
              </div>
            )}

            {needsProfile && (
              <div className="rs-membership-apply-notice" role="status">
                <p>Complete your profile before applying.</p>
                <Link
                  className="rs-membership-profile-link"
                  to="/portal#profile"
                  state={{ returnTo: applicationReturnTo }}
                >
                  Complete profile
                </Link>
              </div>
            )}

            {applications.error && !requiresLogin && !needsProfile && (
              <p className="rs-membership-apply-error" role="alert">{applications.error}</p>
            )}

            {applications.items.map((item) => (
              <article className="rs-membership-application-status" key={item.application_id}>
                <strong>{item.category_name}</strong>
                <span>{item.status.replace(/_/g, ' ')}</span>
              </article>
            ))}

            {application && (
              <p className="rs-membership-apply-success" role="status">
                {message}
              </p>
            )}

            {!applications.loading
              && !requiresLogin
              && !applications.error
              && !application
              && !hasOpenApplication && (
                <form className="rs-membership-apply-form" onSubmit={submitApplication}>
                  <label>
                    Membership
                    <select
                      value={categoryId}
                      onChange={(event) => {
                        setCategoryId(event.target.value)
                        setStudentProof(null)
                        setMessage('')
                      }}
                      required
                    >
                      <option value="">Select a membership</option>
                      {categories.items.map((category) => (
                        <option value={category.category_id} key={category.category_id}>
                          {category.category_name}, {formatMembershipFee(category.fee)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <ListStatus
                    loading={categories.loading}
                    error={categories.error}
                    hasItems={categories.items.length > 0}
                    empty="Membership categories must be configured before you can apply."
                  />

                  <div className="rs-membership-profile-details">
                    <label>
                      Country
                      <input value={account?.country || ''} placeholder="Not set in your profile" readOnly />
                    </label>
                    <label>
                      University or school
                      <input
                        value={account?.institution || ''}
                        placeholder="Not set in your profile"
                        readOnly
                      />
                    </label>
                  </div>
                  <p className="rs-membership-profile-hint">
                    These details come from your account profile.{' '}
                    <Link to="/portal#profile">Update profile</Link>
                  </p>

                  {selectedCategory?.requires_student_proof && (
                    <label className="rs-membership-proof-upload">
                      <strong>Proof that you are a student</strong>
                      <span className="rs-membership-proof-drop">
                        <span aria-hidden="true">↑</span>
                        <b>{studentProof ? studentProof.name : 'Choose your student ID or letter'}</b>
                        <input
                          key={categoryId}
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                          required
                          onChange={handleProofChange}
                        />
                      </span>
                      <small>PDF, JPG or PNG, up to 5 MB</small>
                    </label>
                  )}

                  {message && <p className="rs-membership-apply-error" role="alert">{message}</p>}

                  <div className="rs-membership-apply-actions">
                    <button
                      type="submit"
                      disabled={
                        submitting
                        || !categoryId
                        || !selectedCategory
                        || categories.loading
                        || Boolean(categories.error)
                        || (selectedCategory?.requires_student_proof && !studentProof)
                      }
                    >
                      {submitting ? 'Sending...' : 'Send application'}
                    </button>
                    <Link to="/membership">Back</Link>
                  </div>
                </form>
              )}
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
