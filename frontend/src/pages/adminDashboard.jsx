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
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    posted_date: '',
    location: '',
    deadline: '',
    status: 'published',
  })
  const [opportunityForm, setOpportunityForm] = useState({
    title: '',
    description: '',
    opportunity_date: '',
    deadline: '',
    approval_status: 'published',
    category:''
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [reviewNotes, setReviewNotes] = useState({})
  const [reviewingId, setReviewingId] = useState(null)
  const [membershipCategories, setMembershipCategories] = useState([])
  const [categoryLoading, setCategoryLoading] = useState(false)
  const [categorySaving, setCategorySaving] = useState(false)
  const [categoryFormOpen, setCategoryFormOpen] = useState(false)
  const [editingCategoryId, setEditingCategoryId] = useState(null)
  const [categoryForm, setCategoryForm] = useState({
    category_name: '',
    description: '',
    fee: '',
    requires_student_proof: false,
  })
  const publicOpportunities = useApiList('/api/opportunities/')

  async function loadMembershipCategories() {
    setCategoryLoading(true)
    setError('')
    try {
      const categories = await api.get('/api/admin/membership-categories/')
      setMembershipCategories(categories)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setCategoryLoading(false)
    }
  }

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

  function openMembershipCategoryForm(category) {
    setEditingCategoryId(category?.category_id ?? null)
    setCategoryForm(category
      ? {
          category_name: category.category_name,
          description: category.description,
          fee: String(category.fee),
          requires_student_proof: category.requires_student_proof,
        }
      : {
          category_name: '',
          description: '',
          fee: '',
          requires_student_proof: false,
        })
    setCategoryFormOpen(true)
    window.requestAnimationFrame(() => {
      document.getElementById('membership-category-form')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    })
  }

  function cancelMembershipCategoryEdit() {
    setEditingCategoryId(null)
    setCategoryFormOpen(false)
    setCategoryForm({
      category_name: '',
      description: '',
      fee: '',
      requires_student_proof: false,
    })
  }

  async function saveMembershipCategory(event) {
    event.preventDefault()
    const isEditing = Boolean(editingCategoryId)
    setCategorySaving(true)
    setError('')
    setMessage('')
    try {
      const path = editingCategoryId
        ? `/api/admin/membership-categories/${editingCategoryId}/`
        : '/api/admin/membership-categories/'
      if (editingCategoryId) {
        await api.patch(path, categoryForm)
      } else {
        await api.post(path, categoryForm)
      }
      cancelMembershipCategoryEdit()
      await loadMembershipCategories()
      setMessage(`Membership type ${isEditing ? 'updated' : 'created'} successfully.`)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setCategorySaving(false)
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
        status: item.status,
      })
    } else {
      setOpportunityForm({
        title: item.title,
        description: item.description,
        opportunity_date: item.opportunity_date,
        deadline: item.deadline,
        approval_status: item.approval_status,
        category:item.category,
      })
    }
  }

  function cancelEdit() {
    setEditingContent(null)
    setProgrammeForm({ title: '', description: '', start_date: '', end_date: '' })
    setEventForm({
      title: '',
      description: '',
      posted_date: '',
      location: '',
      deadline: '',
      status: 'published',
    })
    setOpportunityForm({
      title: '', description: '', opportunity_date: '', deadline: '', approval_status: 'published',category:''
    })
  }

  const summary = dashboard?.summary
  const applications = dashboard?.applications || []
  const visibleApplications = applications
  

  function exportApplications() {
    const columns = [
      ['Applicant', 'applicant_name'],
      ['Email', 'applicant_email'],
      ['Category', 'category_name'],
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
    <div className="rs-admin rs-admin-reference">
      <header className="rs-admin-header">
        <a className="rs-brand" href="/admin">
          <img className="rs-logo-image" src="/ydaa-logo-full.jpeg" alt="Youth Diplomacy Academy of Africa" />
          <strong>Admin console</strong>
        </a>
        <div className="rs-header-actions">
          <span className="rs-user-circle" aria-hidden="true">
            {account?.user?.first_name?.[0] || account?.user?.username?.[0] || 'A'}
            {account?.user?.last_name?.[0] || ''}
          </span>
          <span className="rs-admin-user-name">
            {account?.user?.first_name || account?.user?.username || 'Administrator'}
          </span>
          
          <button className="rs-sign-out" type="button" onClick={signOut}>Sign out</button>
        </div>
      </header>

      <div className="rs-admin-layout">
        <aside className="rs-sidebar">
          <nav aria-label="Admin navigation">
            {[
              ['overview', 'Overview'],
              ['members', 'Memberships'],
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
                    loadMembershipCategories()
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
                  ? 'Memberships'
                  : `${activeContent.charAt(0).toUpperCase()}${activeContent.slice(1)}`}
            </h1>
            {activeContent === 'overview' && (
              <button type="button" onClick={exportApplications}>Download applications</button>
            )}
            {activeContent === 'members' && (
              <button
                type="button"
                onClick={() => openMembershipCategoryForm()}
              >
                + Add membership type
              </button>
            )}
            {activeContent !== 'overview' && activeContent !== 'members' && activeContent !== 'news' && (
              <button
                type="button"
                onClick={() => document.getElementById(`${activeContent}-content-form`)?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'center',
                })}
              >
                + Add {activeContent === 'opportunities' ? 'opportunity' : activeContent.slice(0, -1)}
              </button>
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

          {activeContent !== 'members' && <div className="rs-metrics">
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
          </div>}

          {activeContent !== 'overview' && activeContent !== 'members' && (
            <article className={`rs-card rs-content-manager${activeContent === 'programmes' ? ' rs-content-manager-programmes' : ''}${activeContent === 'opportunities' ? ' rs-content-manager-opportunities' : ''}${activeContent === 'events' ? ' rs-content-manager-events' : ''}`}>
              <div className="rs-admin-queue-heading">
                <h2>Manage {activeContent}</h2>
                <span>{contentLoading ? 'Loading...' : `${activeContent === 'programmes' ? programmes.length : activeContent === 'events' ? events.length : opportunityItems.length} items`}</span>
              </div>

              {activeContent === 'programmes' && (
                <>
                  <form id="programmes-content-form" className="rs-content-form rs-programme-content-form" onSubmit={(event) => {
                    event.preventDefault()
                    createContent('programmes', programmeForm, () => setProgrammeForm({
                      title: '', description: '', start_date: '', end_date: '',
                    }))
                  }}>
                    <div className="rs-content-form-heading">
                      <h3>{editingContent?.type === 'programmes' ? 'Edit programme' : 'Add programme'}</h3>
                    </div>
                    <label>
                      Add a poster, JPG or PNG up to 5 MB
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
                    <label>
                      Title
                      <input required placeholder="Name of the programme" value={programmeForm.title} onChange={(event) => setProgrammeForm((current) => ({ ...current, title: event.target.value }))} />
                    </label>
                    <label className="rs-programme-description-field">
                      Description
                      <textarea required placeholder="What people will do and learn" value={programmeForm.description} onChange={(event) => setProgrammeForm((current) => ({ ...current, description: event.target.value }))} />
                    </label>
                    <label>Starts<input required type="date" value={programmeForm.start_date} onChange={(event) => setProgrammeForm((current) => ({ ...current, start_date: event.target.value }))} /></label>
                    <label>Ends<input required type="date" value={programmeForm.end_date} onChange={(event) => setProgrammeForm((current) => ({ ...current, end_date: event.target.value }))} /></label>
                    <button type="submit">{editingContent?.type === 'programmes' ? 'Save programme' : 'Create programme'}</button>
                    {editingContent?.type === 'programmes' && <button type="button" onClick={cancelEdit}>Cancel edit</button>}
                  </form>
                  <div className="rs-content-list rs-programme-content-list">
                    <div className="rs-content-list-heading">
                      <strong>Programme</strong>
                      <strong>Ends</strong>
                      <span>Actions</span>
                    </div>
                    {programmes.map((item) => {
                      const endDate = item.end_date
                        ? new Date(`${item.end_date}T00:00:00`)
                        : null
                      const endDateLabel = endDate && !Number.isNaN(endDate.getTime())
                        ? new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(endDate)
                        : '—'
                      return (
                        <div className="rs-content-row" key={item.programme_id}>
                          {item.poster ? (
                            <img className="rs-content-thumbnail" src={item.poster} alt="" loading="lazy" />
                          ) : (
                            <span className="rs-content-thumbnail rs-content-thumbnail-empty" aria-hidden="true">Y</span>
                          )}
                          <div className="rs-content-row-copy"><strong>{item.title}</strong></div>
                          <small>{endDateLabel}</small>
                          <div className="rs-content-actions">
                            <button type="button" onClick={() => editContent('programmes', item)}>Edit</button>
                            <button type="button" onClick={() => deleteContent('programmes', 'programme_id', item)}>Delete</button>
                          </div>
                        </div>
                      )
                    })}
                    {!contentLoading && programmes.length === 0 && <p>No programmes have been added.</p>}
                  </div>
                </>
              )}

              {activeContent === 'events' && (
                <>
                  <form id="events-content-form" className="rs-content-form rs-event-content-form" onSubmit={(event) => {
                    const formElement = event.currentTarget
                    const status = event.nativeEvent.submitter?.value || eventForm.status
                    event.preventDefault()
                    createContent('events', { ...eventForm, status }, () => setEventForm({
                      title: '',
                      description: '',
                      posted_date: '',
                      location: '',
                      deadline: '',
                      status: 'published',
                    }), formElement)
                  }}>
                    <div className="rs-content-form-heading">
                      <h3>{editingContent?.type === 'events' ? 'Edit event' : 'Add event'}</h3>
                    </div>
                    <label>
                      Add a poster, JPG or PNG up to 5 MB
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        required={editingContent?.type !== 'events'}
                        onChange={(event) => setEventForm((current) => ({
                          ...current,
                          poster: event.target.files?.[0] || null,
                        }))}
                      />
                    </label>
                    <label>
                      Title
                      <input required placeholder="Name of the event" value={eventForm.title} onChange={(event) => setEventForm((current) => ({ ...current, title: event.target.value }))} />
                    </label>
                    <label>
                      Where
                      <input required placeholder="Place, or Online" value={eventForm.location} onChange={(event) => setEventForm((current) => ({ ...current, location: event.target.value }))} />
                    </label>
                    <label className="rs-event-description-field">
                      Description
                      <textarea required placeholder="What will happen" value={eventForm.description} onChange={(event) => setEventForm((current) => ({ ...current, description: event.target.value }))} />
                    </label>
                    <label>
                      Event date
                      <input required type="date" value={eventForm.posted_date} onChange={(event) => setEventForm((current) => ({ ...current, posted_date: event.target.value }))} />
                    </label>
                    <label>
                      Register by
                      <input required type="date" value={eventForm.deadline} onChange={(event) => setEventForm((current) => ({ ...current, deadline: event.target.value }))} />
                    </label>
                    <button type="submit" name="status" value="published">{editingContent?.type === 'events' ? 'Publish changes' : 'Publish'}</button>
                    <button type="submit" name="status" value="draft">Save as draft</button>
                    {editingContent?.type === 'events' && <button type="button" onClick={cancelEdit}>Cancel edit</button>}
                  </form>
                  <div className="rs-content-list rs-event-content-list">
                    <div className="rs-content-list-heading">
                      <strong>Event</strong>
                      <strong>Date</strong>
                      <strong>Status</strong>
                      <span>Actions</span>
                    </div>
                    {events.map((item) => {
                      const eventDate = item.posted_date
                        ? new Date(`${item.posted_date}T00:00:00`)
                        : null
                      const eventDateLabel = eventDate && !Number.isNaN(eventDate.getTime())
                        ? new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(eventDate)
                        : '—'
                      return (
                        <div className="rs-content-row" key={item.event_id}>
                          {item.poster ? (
                            <img className="rs-content-thumbnail" src={item.poster} alt="" loading="lazy" />
                          ) : (
                            <span className="rs-content-thumbnail rs-content-thumbnail-empty" aria-hidden="true">Y</span>
                          )}
                          <div className="rs-content-row-copy"><strong>{item.title}</strong></div>
                          <small>{eventDateLabel}</small>
                          <span className={`rs-admin-status rs-admin-status-${item.status}`}>
                            {item.status === 'draft' ? 'Draft' : 'Published'}
                          </span>
                          <div className="rs-content-actions">
                            <button type="button" onClick={() => editContent('events', item)}>Edit</button>
                            <button type="button" onClick={() => deleteContent('events', 'event_id', item)}>Delete</button>
                          </div>
                        </div>
                      )
                    })}
                    {!contentLoading && events.length === 0 && <p>No events have been added.</p>}
                  </div>
                </>
              )}

              {activeContent === 'opportunities' && (
                <>
                  <form id="opportunities-content-form" className="rs-content-form rs-opportunity-content-form"
                  onSubmit={(event) => {
                      const formElement = event.currentTarget
                      const status = event.nativeEvent.submitter?.value
                      event.preventDefault()

                      createContent(
                        'opportunities',
                        {
                          ...opportunityForm,
                          approval_status: status || opportunityForm.approval_status,
                        },
                        () => setOpportunityForm({
                          title: '',
                          description: '',
                          opportunity_date: '',
                          deadline: '',
                          approval_status: 'published',
                          poster: null,
                          category:'',
                        }),
                        formElement,
                      )
                    }}
                  >
                    <div className="rs-content-form-heading">
                      <h3>{editingContent?.type === 'opportunities' ? 'Edit opportunity' : 'Add opportunity'}</h3>
                    </div>
                    <label>
                      Add a poster, JPG or PNG up to 5 MB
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
                    <label>
                      Title
                      <input required placeholder="Name of the opportunity" value={opportunityForm.title} onChange={(event) => setOpportunityForm((current) => ({ ...current, title: event.target.value }))} />
                    </label>
                    <label>
                      Category
                      <select
                        required
                        value={opportunityForm.category}
                        onChange={(event) => setOpportunityForm((current) => ({
                          ...current,
                          category: event.target.value,
                        }))}
                      >
                        <option value="">Choose a category</option>
                        <option value="fellowship">Fellowship</option>
                        <option value="internship">Internship</option>
                        <option value="scholarship">Scholarship</option>
                        <option value="call_for_papers">Call for papers</option>
                        <option value="other">Other</option>
                      </select>
                    </label>
                    <label className="rs-opportunity-description-field">
                      Description
                      <textarea required placeholder="Who it is for and what it offers" value={opportunityForm.description} onChange={(event) => setOpportunityForm((current) => ({ ...current, description: event.target.value }))} />
                    </label>
                    <label>Starts<input required type="date" value={opportunityForm.opportunity_date} onChange={(event) => setOpportunityForm((current) => ({ ...current, opportunity_date: event.target.value }))} /></label>
                    <label>Closes<input required type="date" value={opportunityForm.deadline} onChange={(event) => setOpportunityForm((current) => ({ ...current, deadline: event.target.value }))} /></label>
                    <button type="submit" name="approval_status" value="published">
                      {editingContent?.type === 'opportunities' ? 'Save changes' : 'Publish'}
                    </button>
                    <button type="submit" name="approval_status" value="pending">Save as draft</button>
                    {editingContent?.type === 'opportunities' && <button type="button" onClick={cancelEdit}>Cancel edit</button>}
                  </form>
                  <div className="rs-content-list rs-programme-content-list rs-opportunity-content-list">
                    <div className="rs-content-list-heading">
                      <strong>Opportunity</strong>
                      <strong>Closes</strong>
                      <strong>Status</strong>
                      <span>Actions</span>
                    </div>
                    {opportunityItems.map((item) => {
                      const deadline = item.deadline
                        ? new Date(`${item.deadline}T00:00:00`)
                        : null
                      const deadlineLabel = deadline && !Number.isNaN(deadline.getTime())
                        ? new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(deadline)
                        : '—'
                      const statusLabel = item.approval_status === 'pending'
                        ? 'Draft'
                        : item.approval_status
                      return (
                        <div className="rs-content-row" key={item.saved_opp_id}>
                          {item.poster ? (
                            <img className="rs-content-thumbnail" src={item.poster} alt="" loading="lazy" />
                          ) : (
                            <span className="rs-content-thumbnail rs-content-thumbnail-empty" aria-hidden="true">Y</span>
                          )}
                          <div className="rs-content-row-copy"><strong>{item.title}</strong></div>
                          <small>{deadlineLabel}</small>
                          <span className={`rs-admin-status rs-admin-status-${item.approval_status}`}>
                            {statusLabel}
                          </span>
                          <div className="rs-content-actions">
                            <button type="button" onClick={() => editContent('opportunities', item)}>Edit</button>
                            <button type="button" onClick={() => deleteContent('opportunities', 'saved_opp_id', item)}>Delete</button>
                          </div>
                        </div>
                      )
                    })}
                    {!contentLoading && opportunityItems.length === 0 && <p>No opportunities have been added.</p>}
                  </div>
                </>
              )}
            </article>
          )}

          {activeContent === 'overview' && (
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
                    <th>Applicant</th><th>Category</th><th>Status</th><th>Review</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleApplications.map((application) => (
                    <tr key={application.application_id}>
                      <td>{application.applicant_name}<br /><small>{application.applicant_email}</small></td>
                      <td>{application.category_name}</td>
                      <td><span className="rs-admin-status">{application.status}</span></td>
                      <td>
                        <textarea
                          aria-label={`Review notes for ${application.applicant_name}`}
                          value={reviewNotes[application.application_id] ?? application.reviewer_notes ?? ''}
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
                      
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </article>

          <div className="rs-admin-detail-grid">
      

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

          {activeContent === 'members' && (
            <div className="rs-membership-admin-grid">
              <section className="rs-card rs-membership-review-panel" id="members">
                <div className="rs-membership-panel-heading">
                  <div>
                    <h2>Waiting for your decision</h2>
                    <p>{visibleApplications.length} application{visibleApplications.length === 1 ? '' : 's'} to review</p>
                  </div>
                  <button type="button" onClick={exportApplications}>Download applications</button>
                </div>

                <div className="rs-membership-review-list">
                  {visibleApplications.map((application) => {
                    const initials = application.applicant_name
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join('')
                      .toUpperCase()
                    const proofRequired = application.category_requires_student_proof
                    const proofSubmitted = application.student_proof_submitted
                    const proofLabel = proofRequired
                      ? proofSubmitted ? 'Proof attached' : 'Proof missing'
                      : 'Complete'

                    return (
                      <article className="rs-membership-review-card" key={application.application_id}>
                        <span className="rs-membership-avatar" aria-hidden="true">
                          {initials || 'M'}
                        </span>
                        <div className="rs-membership-applicant">
                          <strong>{application.applicant_name}</strong>
                          <span>
                            {application.category_name}
                            {application.applicant_address ? `, ${application.applicant_address}` : ''}
                          </span>
                          <small>{application.applicant_email}</small>
                          <details className="rs-membership-review-notes">
                            <summary>Review notes</summary>
                            <textarea
                              aria-label={`Review notes for ${application.applicant_name}`}
                              value={reviewNotes[application.application_id] ?? application.reviewer_notes}
                              onChange={(event) => setReviewNotes((current) => ({
                                ...current,
                                [application.application_id]: event.target.value,
                              }))}
                            />
                          </details>
                        </div>
                        <span className={`rs-membership-proof ${proofRequired && !proofSubmitted ? 'is-missing' : 'is-complete'}`}>
                          {proofLabel}
                        </span>
                        <div className="rs-membership-review-actions">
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
                            Ask for more
                          </button>
                          <button
                            className="rs-membership-reject"
                            type="button"
                            disabled={reviewingId === application.application_id}
                            onClick={() => reviewApplication(application.application_id, 'rejected')}
                          >
                            Reject
                          </button>
                        </div>
                      </article>
                    )
                  })}
                  {!loading && visibleApplications.length === 0 && (
                    <p className="rs-membership-empty">No membership applications are waiting for review.</p>
                  )}
                </div>
              </section>

              <section className="rs-card rs-membership-category-panel" id="memberships">
                <div className="rs-membership-panel-heading">
                  <h2>Types and yearly fees</h2>
                </div>

                {categoryLoading && <p role="status">Loading membership types...</p>}
                {!categoryLoading && membershipCategories.length === 0 && (
                  <p>No membership types have been added.</p>
                )}

                <div className="rs-membership-category-list">
                  {membershipCategories.map((category) => (
                    <article className="rs-membership-category-row" key={category.category_id}>
                      <div>
                        <strong>{category.category_name}</strong>
                        <span>
                          {Number(category.fee) === 0
                            ? 'By agreement'
                            : `UGX ${Number(category.fee).toLocaleString('en-UG', { maximumFractionDigits: 0 })}`}
                        </span>
                      </div>
                      <button type="button" onClick={() => openMembershipCategoryForm(category)}>
                        Edit
                      </button>
                    </article>
                  ))}
                </div>

                {categoryFormOpen && (
                  <form
                    id="membership-category-form"
                    className="rs-membership-category-form"
                    onSubmit={saveMembershipCategory}
                  >
                    <h3>{editingCategoryId ? 'Edit membership type' : 'Add membership type'}</h3>
                    <label>
                      Type name
                      <input
                        required
                        maxLength={100}
                        value={categoryForm.category_name}
                        onChange={(event) => setCategoryForm((current) => ({
                          ...current,
                          category_name: event.target.value,
                        }))}
                      />
                    </label>
                    <label>
                      Description
                      <textarea
                        required
                        value={categoryForm.description}
                        onChange={(event) => setCategoryForm((current) => ({
                          ...current,
                          description: event.target.value,
                        }))}
                      />
                    </label>
                    <label>
                      Yearly fee (UGX)
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        value={categoryForm.fee}
                        onChange={(event) => setCategoryForm((current) => ({
                          ...current,
                          fee: event.target.value,
                        }))}
                      />
                    </label>
                    <label className="rs-membership-proof-toggle">
                      <input
                        type="checkbox"
                        checked={categoryForm.requires_student_proof}
                        onChange={(event) => setCategoryForm((current) => ({
                          ...current,
                          requires_student_proof: event.target.checked,
                        }))}
                      />
                      Requires student proof
                    </label>
                    <div className="rs-membership-category-actions">
                      <button type="submit" disabled={categorySaving}>
                        {categorySaving ? 'Saving...' : 'Save membership type'}
                      </button>
                      <button type="button" onClick={cancelMembershipCategoryEdit}>
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

