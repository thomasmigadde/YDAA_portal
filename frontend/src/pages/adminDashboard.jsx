import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/api'
import { ListStatus, useApiList } from './ReferenceScreens'

export function AdminDashboard() {
  const navigate = useNavigate()
  const [dashboard, setDashboard] = useState(null)
  const [account, setAccount] = useState(null)
  const [activeContent, setActiveContent] = useState('overview')
  const [programmes, setProgrammes] = useState([])
  const [events, setEvents] = useState([])
  const [opportunityItems, setOpportunityItems] = useState([])
  const [editingContent, setEditingContent] = useState(null)
  const [contentLoading, setContentLoading] = useState(false)
  const [programmeForm, setProgrammeForm] = useState({ title: '', description: '', start_date: '', end_date: '' ,poster:null})
  const [eventForm, setEventForm] = useState({ title: '', description: '', posted_date: '', location: '', deadline: '' })
  const [opportunityForm, setOpportunityForm] = useState({
    title: '',
    description: '',
    opportunity_date: '',
    deadline: '',
    approval_status: 'published',
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [reviewNotes, setReviewNotes] = useState({})
  const [reviewingId, setReviewingId] = useState(null)
  const [selectedChapter, setSelectedChapter] = useState('')
  const publicOpportunities = useApiList('/api/opportunities/')

  useEffect(() => {
    let active = true
    api.get('/api/me/')
      .then((result) => {
        if (active) setAccount(result)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
    api.get('/api/admin/membership-applications/')
      .then((result) => {
        if (active) setDashboard(result)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function reviewApplication(applicationId, status) {
    setReviewingId(applicationId)
    setError('')
    setMessage('')
    try {
      await api.patch(`/api/admin/membership-applications/${applicationId}/`, {
        status,
        reviewer_notes: reviewNotes[applicationId] || '',
      })
      const result = await api.get('/api/admin/membership-applications/')
      setDashboard(result)
      setMessage('Application review saved.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setReviewingId(null)
    }
  }

  async function signOut() {
    try {
      await api.post('/api/logout/', {})
      navigate('/login', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function loadContent(type) {
    setContentLoading(true)
    setError('')
    try {
      const result = await api.get(`/api/admin/${type}/`)
      if (type === 'programmes') setProgrammes(result)
      if (type === 'events') setEvents(result)
      if (type === 'opportunities') setOpportunityItems(result)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setContentLoading(false)
    }
  }

  async function createContent(type, form, resetForm, formElement) {
  setError('')
  setMessage('')

  const isEditing = editingContent?.type === type
  const path = isEditing
    ? `/api/admin/${type}/${editingContent.id}/`
    : `/api/admin/${type}/`

  try {
    const payload = new FormData()

    Object.entries(form).forEach(([key, value]) => {
      if (key === 'poster') {
        if (value) payload.append(key, value)
      } else {
        payload.append(key, String(value))
      }
    })

    if (isEditing) {
      await api.patch(path, payload)
    } else {
      await api.post(path, payload)
    }

    resetForm()
    formElement?.reset()
    setEditingContent(null)
    await loadContent(type)

    const label =
      type === 'opportunities'
        ? 'Opportunity'
        : type === 'programmes'
          ? 'Programme'
          : 'Event'

    setMessage(`${label} ${isEditing ? 'updated' : 'created'} successfully.`)
  } catch (requestError) {
    setError(requestError.message)
  }
}

  async function deleteContent(type, idField, item) {
    if (!window.confirm(`Delete "${item.title}"?`)) return
    setError('')
    setMessage('')
    try {
      await api.delete(`/api/admin/${type}/${item[idField]}/`)
      await loadContent(type)
      setMessage('Item deleted successfully.')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function editContent(type, item) {
    const idFields = {
      programmes: 'programme_id',
      events: 'event_id',
      opportunities: 'saved_opp_id',
    }
    setEditingContent({ type, id: item[idFields[type]] })
    if (type === 'programmes') {
      setProgrammeForm({
        title: item.title,
        description: item.description,
        start_date: item.start_date,
        end_date: item.end_date,
      })
    } else if (type === 'events') {
      setEventForm({
        title: item.title,
        description: item.description,
        posted_date: item.posted_date,
        location: item.location,
        deadline: item.deadline,
      })
    } else {
      setOpportunityForm({
        title: item.title,
        description: item.description,
        opportunity_date: item.opportunity_date,
        deadline: item.deadline,
        approval_status: item.approval_status,
      })
    }
  }

  function cancelEdit() {
    setEditingContent(null)
    setProgrammeForm({ title: '', description: '', start_date: '', end_date: '' })
    setEventForm({ title: '', description: '', posted_date: '', location: '', deadline: '' })
    setOpportunityForm({
      title: '', description: '', opportunity_date: '', deadline: '', approval_status: 'published',
    })
  }

  const summary = dashboard?.summary
  const applications = dashboard?.applications || []
  const chapterOptions = [...new Set(applications.map((application) => application.chapter_name))]
  const visibleApplications = applications.filter((application) => (
    !selectedChapter || application.chapter_name === selectedChapter
  ))
  const applicationsByChapter = [...new Set(applications.map((application) => application.chapter_name))]
    .map((chapterName) => ({
      chapterName,
      count: applications.filter((application) => application.chapter_name === chapterName).length,
    }))
  const largestChapterQueue = Math.max(1, ...applicationsByChapter.map((item) => item.count))

  function exportApplications() {
    const columns = [
      ['Applicant', 'applicant_name'],
      ['Email', 'applicant_email'],
      ['Category', 'category_name'],
      ['Chapter', 'chapter_name'],
      ['Submitted', 'submitted_at'],
      ['Status', 'status'],
    ]
    const rows = [
      columns.map(([label]) => label),
      ...visibleApplications.map((application) => columns.map(([, field]) => application[field] || '')),
    ]
    const csv = rows.map((row) => row
      .map((value) => `"${String(value).replace(/"/g, '""')}"`)
      .join(','))
      .join('\r\n')
    const file = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = 'ydaa-membership-applications.csv'
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="rs-admin">
      <header className="rs-admin-header">
        <a className="rs-brand" href="/admin"><span className="rs-logo">YDAA</span><strong>Admin console</strong></a>
        <div className="rs-header-actions">
          <span>
            {account?.user?.first_name || account?.user?.username || 'Administrator'}
          </span>
          <label className="rs-admin-chapter">
            Chapter
            <select value={selectedChapter} onChange={(event) => setSelectedChapter(event.target.value)}>
              <option value="">All chapters</option>
              {chapterOptions.map((chapterName) => (
                <option value={chapterName} key={chapterName}>{chapterName}</option>
              ))}
            </select>
          </label>
          <button className="rs-sign-out" type="button" onClick={signOut}>Sign out</button>
        </div>
      </header>

      <div className="rs-admin-layout">
        <aside className="rs-sidebar">
          <nav aria-label="Admin navigation">
            {[
              ['overview', 'Overview'],
              ['members', 'Members'],
              ['programmes', 'Programmes'],
              ['opportunities', 'Opportunities'],
              ['events', 'Events'],
              ['news','News'],
            ].map(([id, item]) => (
              <button
                type="button"
                className={activeContent === id ? 'active' : ''}
                key={id}
                onClick = {id ==='news'
                  ?()=> navigate('/admin/news')
                  :id === 'members'
                  ?()=>{
                    setActiveContent('members')
                    window.requestAnimationFrame(()=>document.getElementById('members')?.scrollIntoView())

                  }
                  :()=>{
                    setActiveContent(id)
                    if(id !== 'overview')loadContent(id)
                  }
                }
              >
                {item}
              </button>
              
            ))}
            <a href="#memberships">Manage memberships</a>
          </nav>
        </aside>

        <main className="rs-admin-main">
          <div className="rs-section-heading" id="overview">
            <h1>
              {activeContent === 'overview'
                ? 'Overview'
                : activeContent === 'members'
                  ? 'Members'
                  : `Manage ${activeContent}`}
            </h1>
            {(activeContent === 'overview' || activeContent === 'members') && (
              <button type="button" onClick={exportApplications}>Download applications</button>
            )}
          </div>

          {loading && <p role="status">Loading administration data...</p>}
          {error && (
            <p role="alert">
              {error}{' '}
              {error.toLowerCase().includes('credentials') && <Link to="/login">Sign in</Link>}
            </p>
          )}
          {message && <p role="status">{message}</p>}

          <div className="rs-metrics">
            {[
              ['Active members', summary?.active_members ?? '—', 'Across all chapters'],
              ['New applications', summary?.pending_applications ?? '—', 'Awaiting review'],
              ['Renewals due', summary?.renewals_due ?? '—', 'Next 30 days'],
              ['Revenue this year', summary
                ? `UGX ${Number(summary.revenue_this_year).toLocaleString('en-UG', { maximumFractionDigits: 0 })}`
                : '—', 'Successful payments'],
            ].map(([title, value, note]) => (
              <article className="rs-card" key={title}>
                <small>{title}</small><strong className="rs-metric-value">{value}</strong><small>{note}</small>
              </article>
            ))}
          </div>

          {activeContent !== 'overview' && activeContent !== 'members' && (
            <article className="rs-card rs-content-manager">
              <div className="rs-admin-queue-heading">
                <h2>Manage {activeContent}</h2>
                <span>{contentLoading ? 'Loading...' : `${activeContent === 'programmes' ? programmes.length : activeContent === 'events' ? events.length : opportunityItems.length} items`}</span>
              </div>

              {activeContent === 'programmes' && (
                <>
                  <form className="rs-content-form" onSubmit={(event) => {
                    event.preventDefault()
                    createContent('programmes', programmeForm, () => setProgrammeForm({
                      title: '', description: '', start_date: '', end_date: '',
                    }))
                  }}>
                    <label>
                      Programme poster (JPG, PNG, or WebP; max 5 MB)
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        required={!(editingContent?.type === 'programmes' && editingContent.poster)}
                        onChange={(event) => setProgrammeForm((current) => ({
                          ...current,
                          poster: event.target.files?.[0] || null,
                        }))}
                      />
                    </label>
                    <input required placeholder="Programme title" value={programmeForm.title} onChange={(event) => setProgrammeForm((current) => ({ ...current, title: event.target.value }))} />
                    <textarea required placeholder="Programme description" value={programmeForm.description} onChange={(event) => setProgrammeForm((current) => ({ ...current, description: event.target.value }))} />
                    <label>Start date<input required type="date" value={programmeForm.start_date} onChange={(event) => setProgrammeForm((current) => ({ ...current, start_date: event.target.value }))} /></label>
                    <label>End date<input required type="date" value={programmeForm.end_date} onChange={(event) => setProgrammeForm((current) => ({ ...current, end_date: event.target.value }))} /></label>
                    <button type="submit">{editingContent?.type === 'programmes' ? 'Save programme' : 'Add programme'}</button>
                    {editingContent?.type === 'programmes' && <button type="button" onClick={cancelEdit}>Cancel edit</button>}
                  </form>
                  <div className="rs-content-list">
                    {programmes.map((item) => (
                      <div className="rs-content-row" key={item.programme_id}>
                        <div><strong>{item.title}</strong><small>{item.start_date} to {item.end_date}</small></div>
                        <div className="rs-content-actions">
                          <button type="button" onClick={() => editContent('programmes', item)}>Edit</button>
                          <button type="button" onClick={() => deleteContent('programmes', 'programme_id', item)}>Delete</button>
                        </div>
                      </div>
                    ))}
                    {!contentLoading && programmes.length === 0 && <p>No programmes have been added.</p>}
                  </div>
                </>
              )}

              {activeContent === 'events' && (
                <>
                  <form className="rs-content-form" onSubmit={(event) => {
                    event.preventDefault()
                    createContent('events', eventForm, () => setEventForm({
                      title: '', description: '', posted_date: '', location: '', deadline: '',
                    }))
                  }}>
                    <label>
                    Event poster (JPG, PNG, or WebP; max 5 MB)
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      required={!(editingContent?.type === 'programmes' && editingContent.poster)}
                      onChange={(event) => setEventForm((current) => ({
                        ...current,
                        poster: event.target.files?.[0] || null,
                      }))}
                    />
                  </label>
                    <input required placeholder="Event title" value={eventForm.title} onChange={(event) => setEventForm((current) => ({ ...current, title: event.target.value }))} />
                    <textarea required placeholder="Event description" value={eventForm.description} onChange={(event) => setEventForm((current) => ({ ...current, description: event.target.value }))} />
                    <input required placeholder="Location" value={eventForm.location} onChange={(event) => setEventForm((current) => ({ ...current, location: event.target.value }))} />
                    <label>Posted date<input required type="date" value={eventForm.posted_date} onChange={(event) => setEventForm((current) => ({ ...current, posted_date: event.target.value }))} /></label>
                    <label>Deadline<input required type="date" value={eventForm.deadline} onChange={(event) => setEventForm((current) => ({ ...current, deadline: event.target.value }))} /></label>
                    <button type="submit">{editingContent?.type === 'events' ? 'Save event' : 'Add event'}</button>
                    {editingContent?.type === 'events' && <button type="button" onClick={cancelEdit}>Cancel edit</button>}
                  </form>
                  <div className="rs-content-list">
                    {events.map((item) => (
                      <div className="rs-content-row" key={item.event_id}>
                        <div><strong>{item.title}</strong><small>{item.location} · Deadline: {item.deadline}</small></div>
                        <div className="rs-content-actions">
                          <button type="button" onClick={() => editContent('events', item)}>Edit</button>
                          <button type="button" onClick={() => deleteContent('events', 'event_id', item)}>Delete</button>
                        </div>
                      </div>
                    ))}
                    {!contentLoading && events.length === 0 && <p>No events have been added.</p>}
                  </div>
                </>
              )}

              {activeContent === 'opportunities' && (
                <>
                  <form className="rs-content-form" 
                  onSubmit={(event) => {
                      const formElement = event.currentTarget
                      event.preventDefault()

                      createContent(
                        'opportunities',
                        opportunityForm,
                        () => setOpportunityForm({
                          title: '',
                          description: '',
                          opportunity_date: '',
                          deadline: '',
                          approval_status: 'published',
                          poster: null,
                        }),
                        formElement,
                      )
                    }}
                  >
                    <label>
                      Opportunity  poster (JPG, PNG, or WebP; max 5 MB)
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        required={!(editingContent?.type === 'opportunities' && editingContent.poster)}
                        onChange={(event) => setOpportunityForm((current) => ({
                          ...current,
                          poster: event.target.files?.[0] || null,
                        }))}
                      />
                    </label>
                    <input required placeholder="Opportunity title" value={opportunityForm.title} onChange={(event) => setOpportunityForm((current) => ({ ...current, title: event.target.value }))} />
                    <textarea required placeholder="Opportunity description" value={opportunityForm.description} onChange={(event) => setOpportunityForm((current) => ({ ...current, description: event.target.value }))} />
                    <label>Opportunity date<input required type="date" value={opportunityForm.opportunity_date} onChange={(event) => setOpportunityForm((current) => ({ ...current, opportunity_date: event.target.value }))} /></label>
                    <label>Deadline<input required type="date" value={opportunityForm.deadline} onChange={(event) => setOpportunityForm((current) => ({ ...current, deadline: event.target.value }))} /></label>
                    <label>Status
                      <select value={opportunityForm.approval_status} onChange={(event) => setOpportunityForm((current) => ({ ...current, approval_status: event.target.value }))}>
                        <option value="published">Published</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </label>
                    <button type="submit">{editingContent?.type === 'opportunities' ? 'Save opportunity' : 'Add opportunity'}</button>
                    {editingContent?.type === 'opportunities' && <button type="button" onClick={cancelEdit}>Cancel edit</button>}
                  </form>
                  <div className="rs-content-list">
                    {opportunityItems.map((item) => (
                      <div className="rs-content-row" key={item.saved_opp_id}>
                        <div><strong>{item.title}</strong><small>Deadline: {item.deadline} · {item.approval_status}</small></div>
                        <div className="rs-content-actions">
                          <button type="button" onClick={() => editContent('opportunities', item)}>Edit</button>
                          <button type="button" onClick={() => deleteContent('opportunities', 'saved_opp_id', item)}>Delete</button>
                        </div>
                      </div>
                    ))}
                    {!contentLoading && opportunityItems.length === 0 && <p>No opportunities have been added.</p>}
                  </div>
                </>
              )}
            </article>
          )}

          {(activeContent === 'overview' || activeContent === 'members') && (
          <>
          <article className="rs-card rs-application-queue">
            <div className="rs-admin-queue-heading" id="members">
              <h2>Membership applications awaiting review</h2>
              <a href="#members">Open queue <span aria-hidden="true">→</span></a>
            </div>
            <div className="rs-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Applicant</th><th>Category</th><th>Chapter</th><th>Status</th><th>Review</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleApplications.map((application) => (
                    <tr key={application.application_id}>
                      <td>{application.applicant_name}<br /><small>{application.applicant_email}</small></td>
                      <td>{application.category_name}</td>
                      <td>{application.chapter_name}</td>
                      <td><span className="rs-admin-status">{application.status}</span></td>
                      <td>
                        <textarea
                          aria-label={`Review notes for ${application.applicant_name}`}
                          value={reviewNotes[application.application_id] ?? application.reviewer_notes}
                          onChange={(event) => setReviewNotes((current) => ({
                            ...current,
                            [application.application_id]: event.target.value,
                          }))}
                        />
                        <div className="rs-actions">
                          <button
                            className="rs-approve"
                            type="button"
                            disabled={reviewingId === application.application_id}
                            onClick={() => reviewApplication(application.application_id, 'approved')}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={reviewingId === application.application_id}
                            onClick={() => reviewApplication(application.application_id, 'more_information')}
                          >
                            Request information
                          </button>
                          <button
                            type="button"
                            disabled={reviewingId === application.application_id}
                            onClick={() => reviewApplication(application.application_id, 'rejected')}
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!loading && visibleApplications.length === 0 && (
                    <tr>
                      <td colSpan="5">
                        {selectedChapter
                          ? 'No applications are awaiting review for this chapter.'
                          : 'No membership applications are awaiting review.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </article>

          <div className="rs-admin-detail-grid">
            <section className="rs-card rs-admin-chapter-summary">
              <h2>Pending applications by chapter</h2>
              {applicationsByChapter.length ? applicationsByChapter.map((item) => (
                <div className="rs-chapter-bar-row" key={item.chapterName}>
                  <span>{item.chapterName}</span>
                  <div className="rs-chapter-bar" aria-label={`${item.count} pending applications`}>
                    <span style={{ width: `${(item.count / largestChapterQueue) * 100}%` }} />
                  </div>
                  <strong>{item.count}</strong>
                </div>
              )) : <p>No pending applications to summarize.</p>}
            </section>

            <section className="rs-card rs-admin-open-calls" id="open-calls">
              <div className="rs-admin-queue-heading">
                <h2>Open opportunities</h2>
                <Link to="/opportunities">View all <span aria-hidden="true">→</span></Link>
              </div>
              <ListStatus
                loading={publicOpportunities.loading}
                error={publicOpportunities.error}
                hasItems={publicOpportunities.items.length > 0}
                empty="No open opportunities are available."
              />
              {publicOpportunities.items.slice(0, 4).map((opportunity) => (
                <div className="rs-admin-opportunity-row" key={opportunity.saved_opp_id}>
                  <strong>{opportunity.title}</strong>
                  <span>Deadline: {opportunity.deadline}</span>
                </div>
              ))}
            </section>
          </div>
          </>
          )}
        </main>
      </div>
    </div>
  )
}

