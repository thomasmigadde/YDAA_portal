import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/api'
import {
  ListStatus,
  PublicFooter,
  PublicHeader,
  useApiList,
} from './ReferenceScreens'

export function ProgrammeApplicationScreen() {
  const { programmeId } = useParams()
  const programmes = useApiList('/api/programmes/')
  const [motivation, setMotivation] = useState('')
  const [experience, setExperience] = useState('')
  const [goals, setGoals] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const programme = programmes.items.find(
    (item) => item.programme_id === Number(programmeId),
  )

  async function submitApplication(event) {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')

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
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rs-site">
      <PublicHeader />
      <main className="rs-section rs-tinted">
        <h1>Apply for a programme</h1>

        <ListStatus
          loading={programmes.loading}
          error={programmes.error}
          hasItems={Boolean(programme)}
          empty="This programme is unavailable."
        />

        {programme && (
          <>
            <article className="rs-card">
              <h2>{programme.title}</h2>
              <p>{programme.description}</p>
              <p>{programme.start_date} – {programme.end_date}</p>
            </article>

            <form
              className="rs-programme-application-form"
              onSubmit={submitApplication}
            >
              <label>
                Why are you interested in this programme?
                <textarea
                  required
                  value={motivation}
                  onChange={(event) => setMotivation(event.target.value)}
                />
              </label>

              <label>
                Relevant experience or skills (optional)
                <textarea
                  value={experience}
                  onChange={(event) => setExperience(event.target.value)}
                />
              </label>

              <label>
                What do you hope to achieve?
                <textarea
                  required
                  value={goals}
                  onChange={(event) => setGoals(event.target.value)}
                />
              </label>

              <button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit application'}
              </button>
            </form>
          </>
        )}

        {message && <p role="status">{message}</p>}
        <Link to="/portal/programmes">Back to programmes</Link>
      </main>
      <PublicFooter />
    </div>
  )
}