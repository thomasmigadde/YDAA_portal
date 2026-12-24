import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { api } from '../api/api'
import {
  PublicFooter,
  PublicHeader,
  opportunityCategory,
  useApiList,
} from './ReferenceScreens'

function formatOpportunityDate(value) {
  const date = value ? new Date(`${value}T00:00:00`) : null
  if (!date || Number.isNaN(date.getTime())) return 'To be confirmed'
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function OpportunityApplicationScreen() {
  const { opportunityId } = useParams()
  const location = useLocation()
  const opportunities = useApiList('/api/opportunities/')
  const applications = useApiList('/api/opportunity-applications/')
  const [account, setAccount] = useState(null)
  const [accountStatus, setAccountStatus] = useState('loading')
  const [notes, setNotes] = useState('')
  const [cvFile, setCvFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [application, setApplication] = useState(null)
  const [error, setError] = useState('')
  const opportunity = opportunities.items.find(
    (item) => item.saved_opp_id === Number(opportunityId),
  )
  const existingApplication = applications.items.find(
    (item) => item.opportunity_id === Number(opportunityId),
  )

  useEffect(() => {
    let active = true
    api.get('/api/me/')
      .then((result) => {
        if (active) {
          setAccount(result.user)
          setAccountStatus('signed-in')
        }
      })
      .catch((requestError) => {
        if (!active) return
        if (requestError.message.toLowerCase().includes('credentials')) {
          setAccountStatus('visitor')
        } else {
          setError(requestError.message)
          setAccountStatus('error')
        }
      })
    return () => {
      active = false
    }
  }, [])

  async function submitApplication(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const payload = new FormData()
      payload.append('opportunity_id', String(Number(opportunityId)))
      payload.append('notes', notes)
      if (cvFile) payload.append('cv', cvFile)
      const result = await api.post('/api/opportunity-applications/', payload)
      setApplication(result)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const returnToApplication = { from: location.pathname }

  return (
    <div className="rs-site rs-programmes-site rs-programme-apply-site rs-opportunity-apply-site">
      <PublicHeader
        activePath="/opportunities"
        memberUser={account}
        memberMode={accountStatus === 'signed-in'}
      />
      <main className="rs-section rs-programme-application-page rs-opportunity-apply-page">
        {opportunities.loading && <p role="status">Loading opportunity...</p>}
        {opportunities.error && <p role="alert">{opportunities.error}</p>}
        {!opportunities.loading && !opportunities.error && !opportunity && (
          <p role="alert">This opportunity is no longer open for applications.</p>
        )}
        {accountStatus === 'loading' && <p role="status">Checking your account...</p>}
        {accountStatus === 'visitor' && opportunity && (
          <section className="rs-card rs-opportunity-visitor">
            <h2>Sign in to apply</h2>
            <p>Create an account or sign in first. After that, you will return here to submit your application.</p>
            <Link to="/login" state={returnToApplication}>Sign in</Link>
            {' · '}
            <Link to="/register" state={returnToApplication}>Create an account</Link>
          </section>
        )}
        {accountStatus === 'signed-in' && opportunity && (
          <div className="rs-programme-apply-layout rs-opportunity-apply-layout">
            <article className="rs-card rs-programme-apply-summary rs-opportunity-apply-summary">
              <div className="rs-programme-apply-art rs-opportunity-apply-art">
                {opportunity.poster ? (
                  <img src={opportunity.poster} alt={`${opportunity.title} poster`} />
                ) : (
                  <span aria-hidden="true" />
                )}
              </div>
              <div className="rs-programme-apply-summary-copy rs-opportunity-apply-summary-copy">
                <span className="rs-programme-apply-tag rs-opportunity-apply-tag">
                  {opportunityCategory(opportunity)}
                </span>
                <h2>{opportunity.title}</h2>
                <p>{opportunity.description}</p>
                <dl>
                  <div>
                    <dt>Starts</dt>
                    <dd>{formatOpportunityDate(opportunity.opportunity_date)}</dd>
                  </div>
                  <div>
                    <dt>Closes</dt>
                    <dd>{formatOpportunityDate(opportunity.deadline)}</dd>
                  </div>
                </dl>
              </div>
            </article>

            <section className="rs-card rs-programme-apply-panel rs-opportunity-apply-panel">
              <h1>Your application</h1>
              <div className="rs-programme-applicant rs-opportunity-applicant">
                <span aria-hidden="true">
                  {[
                    account?.first_name?.[0],
                    account?.last_name?.[0],
                  ].filter(Boolean).join('').toUpperCase() || 'M'}
                </span>
                <p>
                  Applying as <strong>
                    {account?.first_name
                      ? `${account.first_name} ${account.last_name || ''}`.trim()
                      : account?.username || 'Member'}
                  </strong>
                </p>
                <Link to="/portal">Change details</Link>
              </div>

              {existingApplication ? (
                <p className="rs-programme-apply-success rs-opportunity-apply-success" role="status">
                  You have already applied. Current status: {existingApplication.status}.
                </p>
              ) : application ? (
                <p className="rs-programme-apply-success rs-opportunity-apply-success" role="status">
                  Your application for {opportunity.title} has been submitted.
                </p>
              ) : (
                <form
                  className="rs-opportunity-application-form rs-programme-application-form rs-programme-apply-form rs-opportunity-apply-form"
                  onSubmit={submitApplication}
                >
                  <label>
                    Why are you interested? (optional)
                    <textarea
                      maxLength={2000}
                      value={notes}
                      placeholder="A few sentences is enough"
                      onChange={(event) => setNotes(event.target.value)}
                    />
                  </label>

                  <label className="rs-opportunity-cv-upload">
                    <span aria-hidden="true">+</span>
                    <strong>{cvFile ? cvFile.name : 'Add your CV, PDF or Word'}</strong>
                    <small>PDF, DOC or DOCX · up to 5 MB</small>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={(event) => {
                        const file = event.target.files?.[0] || null
                        if (file && file.size > 5 * 1024 * 1024) {
                          setError('Your CV must be 5 MB or less.')
                          event.target.value = ''
                          setCvFile(null)
                          return
                        }
                        setError('')
                        setCvFile(file)
                      }}
                    />
                  </label>

                  {error && <p className="rs-programme-apply-error rs-opportunity-apply-error" role="alert">{error}</p>}

                  <div className="rs-programme-apply-actions rs-opportunity-apply-actions">
                    <button type="submit" disabled={submitting || applications.loading}>
                      {submitting ? 'Sending...' : 'Send application'}
                    </button>
                    <Link to="/portal/opportunities">Back to opportunities</Link>
                  </div>
                </form>
              )}
            </section>
          </div>
        )}
        {accountStatus === 'error' && <p role="alert">{error}</p>}
        {applications.error && accountStatus === 'signed-in' && (
          <p role="alert">{applications.error}</p>
        )}
      </main>
      <PublicFooter />
    </div>
  )
}