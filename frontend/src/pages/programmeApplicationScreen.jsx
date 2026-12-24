import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/api'
import {
  ListStatus,
  PublicFooter,
  PublicHeader,
  programmeCategory,
  useApiList,
} from './ReferenceScreens'

function formatProgrammeDate(value) {
  const date = value ? new Date(`${value}T00:00:00`) : null
  if (!date || Number.isNaN(date.getTime())) return 'To be confirmed'
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

export function ProgrammeApplicationScreen() {
  const { programmeId } = useParams()
  const programmes = useApiList('/api/programmes/')
  const [account, setAccount] = useState(null)
  const [motivation, setMotivation] = useState('')
  const [experience, setExperience] = useState('')
  const [goals, setGoals] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [accountError, setAccountError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    api.get('/api/me/')
      .then((result) => {
        if (active) setAccount(result)
      })
      .catch((requestError) => {
        if (active) setAccountError(requestError.message)
      })
    return () => {
      active = false
    }
  }, [])

  const programme = programmes.items.find(
    (item) => item.programme_id === Number(programmeId),
  )

  async function submitApplication(event) {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')
    setError('')

    const notes = [
      `Motivation:\n${motivation.trim()}`,
      `Relevant experience or skills:\n${experience.trim() || 'Not provided'}`,
      `Goals:\n${goals.trim()}`,
    ].join('\n\n')

    try {
      await api.post('/api/programme-applications/', {
        programme_id: Number(programmeId),
        notes,
      })
      setMessage('Your application has been submitted.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rs-site rs-programmes-site rs-programme-apply-site">
      <PublicHeader activePath="/programmes" memberUser={account?.user} memberMode />
      <main className="rs-section rs-programme-application-page">
        {accountError && <p role="alert">{accountError}</p>}

        <ListStatus
          loading={programmes.loading}
          error={programmes.error}
          hasItems={Boolean(programme)}
          empty="This programme is unavailable."
        />

        {programme && (
          <div className="rs-programme-apply-layout">
            <article className="rs-card rs-programme-apply-summary">
              <div className="rs-programme-apply-art">
                {programme.poster ? (
                  <img src={programme.poster} alt={`${programme.title} poster`} />
                ) : (
                  <span aria-hidden="true" />
                )}
              </div>
              <div className="rs-programme-apply-summary-copy">
                <span className="rs-programme-apply-tag">{programmeCategory(programme)}</span>
                <h2>{programme.title}</h2>
                <p>{programme.description}</p>
                <dl>
                  <div>
                    <dt>Runs</dt>
                    <dd>
                      {formatProgrammeDate(programme.start_date)}
                      {' – '}
                      {formatProgrammeDate(programme.end_date)}
                    </dd>
                  </div>
                  <div>
                    <dt>Closes</dt>
                    <dd>{formatProgrammeDate(programme.end_date)}</dd>
                  </div>
                </dl>
              </div>
            </article>

            <section className="rs-card rs-programme-apply-panel">
              <h1>Your application</h1>
              <div className="rs-programme-applicant">
                <span aria-hidden="true">
                  {[
                    account?.user?.first_name?.[0],
                    account?.user?.last_name?.[0],
                  ].filter(Boolean).join('').toUpperCase() || 'M'}
                </span>
                <p>
                  Applying as <strong>
                    {account?.user?.first_name
                      ? `${account.user.first_name} ${account.user.last_name || ''}`.trim()
                      : account?.user?.username || 'Member'}
                  </strong>
                </p>
                <Link to="/portal">Change details</Link>
              </div>

              <form className="rs-programme-application-form rs-programme-apply-form" onSubmit={submitApplication}>
                <label>
                  Why do you want to join this programme?
                  <textarea
                    required
                    maxLength={2000}
                    value={motivation}
                    placeholder="Tell us what draws you to diplomacy"
                    onChange={(event) => setMotivation(event.target.value)}
                  />
                </label>

                <label>
                  Your experience or skills (optional)
                  <textarea
                    maxLength={2000}
                    value={experience}
                    placeholder="Clubs, volunteering, work or study"
                    onChange={(event) => setExperience(event.target.value)}
                  />
                </label>

                <label>
                  What do you hope to achieve?
                  <textarea
                    required
                    maxLength={2000}
                    value={goals}
                    placeholder="What would you like to do after the programme?"
                    onChange={(event) => setGoals(event.target.value)}
                  />
                </label>

                {error && <p className="rs-programme-apply-error" role="alert">{error}</p>}
                {message && <p className="rs-programme-apply-success" role="status">{message}</p>}

                <div className="rs-programme-apply-actions">
                  <button type="submit" disabled={submitting}>
                    {submitting ? 'Sending...' : 'Send application'}
                  </button>
                  <Link to="/portal/programmes">Back to programmes</Link>
                </div>
              </form>
            </section>
          </div>
        )}

      </main>
      <PublicFooter />
    </div>
  )
}