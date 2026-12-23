import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { api } from '../api/api'
import {
  PublicFooter,
  PublicHeader,
  opportunityCategory,
  useApiList,
} from './ReferenceScreens'

export function OpportunityApplicationScreen() {
  const { opportunityId } = useParams()
  const location = useLocation()
  const opportunities = useApiList('/api/opportunities/')
  const applications = useApiList('/api/opportunity-applications/')
  const [account, setAccount] = useState(null)
  const [accountStatus, setAccountStatus] = useState('loading')
  const [notes, setNotes] = useState('')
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
      const result = await api.post('/api/opportunity-applications/', {
        opportunity_id: Number(opportunityId),
        notes,
      })
      setApplication(result)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const returnToApplication = { from: location.pathname }

  return (
    <div className="rs-site">
      <PublicHeader />
      <main className="rs-section rs-tinted rs-opportunity-application">
        <h1>Apply for an opportunity</h1>
        {opportunities.loading && <p role="status">Loading opportunity...</p>}
        {opportunities.error && <p role="alert">{opportunities.error}</p>}
        {!opportunities.loading && !opportunities.error && !opportunity && (
          <p role="alert">This opportunity is no longer open for applications.</p>
        )}
        {opportunity && (
          <article className="rs-card">
            <span className="rs-tag">{opportunityCategory(opportunity)}</span>
            <h2>{opportunity.title}</h2>
            <p>{opportunity.description}</p>
            <p>Deadline: {opportunity.deadline}</p>
          </article>
        )}
        {accountStatus === 'loading' && <p role="status">Checking your account...</p>}
        {accountStatus === 'visitor' && opportunity && (
          <section className="rs-card">
            <h2>Sign in to apply</h2>
            <p>Create an account or sign in first. After that, you will return here to submit your application.</p>
            <Link to="/login" state={returnToApplication}>Sign in</Link>
            {' · '}
            <Link to="/register" state={returnToApplication}>Create an account</Link>
          </section>
        )}
        {accountStatus === 'signed-in' && opportunity && (
          <section className="rs-card">
            {existingApplication ? (
              <p role="status">You have already applied. Current status: {existingApplication.status}.</p>
            ) : application ? (
              <p role="status">Your application for {opportunity.title} has been submitted.</p>
            ) : (
              <>
                <h2>Your application</h2>
                <p>
                  Applying as {account?.first_name} {account?.last_name} ({account?.email}).
                </p>
                <form className="rs-opportunity-application-form" onSubmit={submitApplication}>
                  <label>
                    Why are you interested? (optional)
                    <textarea
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                    />
                  </label>
                  <button type="submit" disabled={submitting || applications.loading}>
                    {submitting ? 'Submitting...' : 'Submit application'}
                  </button>
                </form>
              </>
            )}
          </section>
        )}
        {error && <p role="alert">{error}</p>}
        {applications.error && accountStatus === 'signed-in' && (
          <p role="alert">{applications.error}</p>
        )}
      </main>
      <PublicFooter />
    </div>
  )
}