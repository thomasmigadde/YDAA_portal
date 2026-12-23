import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { api } from '../api/api'
import { PublicFooter, PublicHeader, useApiList } from './ReferenceScreens'

export function EventRegistrationScreen() {
  const { eventId } = useParams()
  const location = useLocation()
  const events = useApiList('/api/events/')
  const [accountStatus, setAccountStatus] = useState('loading')
  const [submitting, setSubmitting] = useState(false)
  const [registered, setRegistered] = useState(false)
  const [error, setError] = useState('')
  const [registrationForm, setRegistrationForm] = useState({
    attendee_first_name: '',
    attendee_last_name: '',
    attendee_email: '',
    attendee_phone_number: '',
    organization: '',
    notes: '',
    accessibility_needs: '',
  })
  const event = events.items.find((item) => item.event_id === Number(eventId))

  useEffect(() => {
    let active = true
    api.get('/api/me/')
      .then((account) => {
        if (!active) return
        setRegistrationForm((current) => ({
          ...current,
          attendee_first_name: account.user.first_name || '',
          attendee_last_name: account.user.last_name || '',
          attendee_email: account.user.email || '',
          attendee_phone_number: account.user.phone_number || '',
          organization: account.user.institution || '',
        }))
        setAccountStatus('signed-in')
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

  async function confirmRegistration(submitEvent) {
    submitEvent.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await api.post(`/api/events/${eventId}/register/`, registrationForm)
      setRegistered(true)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const returnToEventRegistration = { from: location.pathname }

  return (
    <div className="rs-site">
      <PublicHeader />
      <main className="rs-section rs-tinted rs-event-registration">
        <h1>Register for an event</h1>
        {events.loading && <p role="status">Loading event details...</p>}
        {events.error && <p role="alert">{events.error}</p>}
        {!events.loading && !events.error && !event && (
          <p role="alert">This event is unavailable or registration has closed.</p>
        )}
        {event && (
          <article className="rs-card">
            <h2>{event.title}</h2>
            <p>{event.description}</p>
            <p><strong>Location:</strong> {event.location}</p>
            <p><strong>Registration deadline:</strong> {event.deadline}</p>
          </article>
        )}

        {accountStatus === 'loading' && <p role="status">Checking your account...</p>}
        {accountStatus === 'visitor' && event && (
          <section className="rs-card">
            <h2>Your details are needed before you can register</h2>
            <p>
              Please sign in or create an account with your name, email, phone number,
              address, and password. Creating an account will not register you for this event;
              you will confirm registration on the next step.
            </p>
            <Link to="/login" state={returnToEventRegistration}>Sign in</Link>
            {' · '}
            <Link to="/register" state={returnToEventRegistration}>Create an account</Link>
          </section>
        )}
        {accountStatus === 'signed-in' && event && !registered && (
          <section className="rs-card">
            <h2>Confirm your registration</h2>
            <p>Check your contact details and provide any additional information before confirming.</p>
            <form className="rs-event-registration-form" onSubmit={confirmRegistration}>
              <label>
                First name
                <input
                  required
                  autoComplete="given-name"
                  value={registrationForm.attendee_first_name}
                  onChange={(event) => setRegistrationForm((current) => ({
                    ...current,
                    attendee_first_name: event.target.value,
                  }))}
                />
              </label>
              <label>
                Last name
                <input
                  required
                  autoComplete="family-name"
                  value={registrationForm.attendee_last_name}
                  onChange={(event) => setRegistrationForm((current) => ({
                    ...current,
                    attendee_last_name: event.target.value,
                  }))}
                />
              </label>
              <label>
                Email
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={registrationForm.attendee_email}
                  onChange={(event) => setRegistrationForm((current) => ({
                    ...current,
                    attendee_email: event.target.value,
                  }))}
                />
              </label>
              <label>
                Phone number
                <input
                  required
                  type="tel"
                  autoComplete="tel"
                  value={registrationForm.attendee_phone_number}
                  onChange={(event) => setRegistrationForm((current) => ({
                    ...current,
                    attendee_phone_number: event.target.value,
                  }))}
                />
              </label>
              <label>
                Organization or affiliation (optional)
                <input
                  autoComplete="organization"
                  value={registrationForm.organization}
                  onChange={(event) => setRegistrationForm((current) => ({
                    ...current,
                    organization: event.target.value,
                  }))}
                />
              </label>
              <label>
                Accessibility needs (optional)
                <textarea
                  value={registrationForm.accessibility_needs}
                  onChange={(event) => setRegistrationForm((current) => ({
                    ...current,
                    accessibility_needs: event.target.value,
                  }))}
                />
              </label>
              <label>
                Other relevant information (optional)
                <textarea
                  value={registrationForm.notes}
                  onChange={(event) => setRegistrationForm((current) => ({
                    ...current,
                    notes: event.target.value,
                  }))}
                />
              </label>
              <button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Confirm registration'}
              </button>
            </form>
          </section>
        )}
        {registered && (
          <p role="status">
            Your registration for {event?.title} is confirmed.
            {' '}Confirmation will be associated with {registrationForm.attendee_email}.
          </p>
        )}
        {error && <p role="alert">{error}</p>}
      </main>
      <PublicFooter />
    </div>
  )
}