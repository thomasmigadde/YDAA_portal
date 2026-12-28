import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api/api'
import {
  ListStatus,
  OpportunityCards,
  PortalSidebar,
  ProgrammeCards,
  eventDateParts,
  useApiList,
} from './ReferenceScreens'


export function MemberDashboard({ mobile = false }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [account, setAccount] = useState(null)
  const [loading, setLoading] = useState(true)
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [cvFile, setCvFile] = useState(null)
  const [error, setError] = useState('')
  const [profileForm, setProfileForm] = useState(null)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [dashboardSearch, setDashboardSearch] = useState('')
  const [profileOpen, setProfileOpen] = useState(
    Boolean(location.state?.returnTo)|| location.hash ==='#profile'
  )
  const opportunities = useApiList('/api/opportunities/')
  const programmes = useApiList('/api/programmes/')
  const events = useApiList('/api/events/')
  const news = useApiList('/api/news/')
  const membershipApplications = useApiList('/api/membership-applications/')
  const programmeApplications = useApiList('/api/programme-applications/')
  const [applyingProgrammeId, setApplyingProgrammeId] = useState(null)
  const [applicationMessage, setApplicationMessage] = useState('')
  const [submittedProgrammeApplications, setSubmittedProgrammeApplications] = useState([])
  const [applicationFilter, setApplicationFilter] = useState('All')
  const [selectedProgrammeId, setSelectedProgrammeId] = useState(null)
  const initial = {
    motivation:'',
    experience:'',
    goals:'',

  }
  const [programmeApplicationForm, setProgrammeApplicationForm] = useState({...initial})

  useEffect(() => {
    if (!photo) {
      setPhotoPreview('')
      return undefined
    }

    const previewUrl = URL.createObjectURL(photo)
    setPhotoPreview(previewUrl)
    return () => URL.revokeObjectURL(previewUrl)
  }, [photo])

  useEffect(() => {
    let active = true
    api.get('/api/me/')
      .then((result) => {
        if (active) {
          if (result.is_admin) {
            navigate('/admin', { replace: true })
            return
          }
          setAccount(result)
          setProfileForm({
            first_name: result.user.first_name || '',
            last_name: result.user.last_name || '',
            phone_number: result.user.phone_number || '',
            address: result.user.address || '',
            country: result.user.country || '',
            institution: result.user.institution || '',
            bio: result.user.bio || '',
            interests: result.user.interests || '',
            can_offer: result.user.can_offer || '',
            looking_for: result.user.looking_for || '',
            recommendation_opt_in: result.user.recommendation_opt_in || false,
          })
        }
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
  }, [navigate])

  async function signOut() {
    try {
      await api.post('/api/logout/', {})
      navigate('/login')
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function saveProfile(event) {
    event.preventDefault()
    setSavingProfile(true)
    setProfileMessage('')
    try {
      const formData = new FormData()
      Object.entries(profileForm || {}).forEach(([name,value])=>{
        formData.append(name, String(value??''))
      })
      if (cvFile) formData.append('cv',cvFile)

      if(photo) formData.append('photo',photo) 

      const result = await api.patch('/api/me/', formData)
      setAccount(result)
      setCvFile(null)
      setPhoto(null)
      setProfileMessage('Profile updated')

      if(location.state?.returnTo){
        navigate(location.state.returnTo, {replace:true})
      }
      
      
    } catch (requestError) {
      setProfileMessage(requestError.message)
    } finally {
      setSavingProfile(false)
    }
  }

  function updateProfileField(event) {
    setProfileForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function startProgrammeApplication(programmeId){
    setSelectedProgrammeId(programmeId)
    setProgrammeApplicationForm({...initial})
    setApplicationMessage('')
  }

  async function applyToProgramme(e){
    e.preventDefault()

    const programmeId = selectedProgrammeId
    if(programmeId === null){
      setApplicationMessage('Select A programme first')
      return
    }

    setApplyingProgrammeId(programmeId)
    setApplicationMessage('')

    const notes = [
      `Motivation:\n${programmeApplicationForm.motivation.trim()}`,
      `Relevant experience or skills:\n${programmeApplicationForm.experience.trim()||'Not found'}`,
      `Goals:\n${programmeApplicationForm.goals.trim()}`,
    ].join('\n\n')

    try {
      const application = await api.post('/api/programme-application/',{
        programme_id: programmeId,
        notes,
      })

      setSubmittedProgrammeApplications((current)=> [...current,application])
      setApplicationMessage('Your application has been submitted')
      setSelectedProgrammeId(null)

    }catch(requestError){
      setApplicationMessage(requestError.message)
    }finally{
      setApplyingProgrammeId(null)
    }

  }

  const member = account?account.user: undefined
  const membership = account?.membership
  const savedPhotoUrl = member?.photo
    ? new URL(member.photo, import.meta.env.VITE_API_URL || window.location.origin).toString()
    : ''
  const displayedPhoto = photoPreview || savedPhotoUrl

  let hasMembershipApplication = false;
  const activeStatus = ['submitted', 'approved','more_information'];

  for(const application of membershipApplications.items){
    if(activeStatus.includes(application.status)){
      hasMembershipApplication = true;
    }

  }
  const profileFields = [
    member?.first_name,
    member?.last_name,
    member?.phone_number,
    member?.address,
    member?.country,
    member?.account_type === 'partner' ? member?.institution : member?.cv,
    hasMembershipApplication?'applied':'',
  ]
  const profileCompletion = Math.round(
    (profileFields.filter((value) => String(value || '').trim()).length / profileFields.length) * 100,
  )
  const allProgrammeApplications = [
    ...programmeApplications.items,
    ...submittedProgrammeApplications,
  ]
  const searchTerm = dashboardSearch.trim().toLowerCase()
  const matchesSearch = (...values) => (
    !searchTerm || values.some((value) => String(value || '').toLowerCase().includes(searchTerm))
  )
  const filteredOpportunities = opportunities.items.filter((item) => (
    matchesSearch(item.title, item.description)
  ))
  const filteredProgrammes = programmes.items.filter((item) => (
    matchesSearch(item.title, item.description)
  ))
  const filteredMembershipApplications = membershipApplications.items.filter((item) => (
    matchesSearch(item.category_name, item.chapter_name, item.status)
  ))
  const filteredProgrammeApplications = allProgrammeApplications.filter((item) => (
    matchesSearch(item.programme_title, item.status, item.programme_id)
  ))
  const applicationRows = [
    ...filteredMembershipApplications.map((application) => ({
      id: `membership-${application.application_id}`,
      kind: 'Membership',
      title: application.category_name || 'Membership application',
      detail: application.chapter_name || 'YDAA membership',
      status: application.status || 'submitted',
    })),
    ...filteredProgrammeApplications.map((application) => ({
      id: `programme-${application.application_id}`,
      kind: 'Programme',
      title: application.programme_title || `Programme ${application.programme_id}`,
      detail: 'Programme application',
      status: application.status || 'draft',
    })),
  ]
  const visibleApplicationRows = applicationRows.filter((application) => {
    const status = application.status.toLowerCase()
    if (applicationFilter === 'Waiting') return ['submitted', 'in_review', 'pending', 'reviewed'].includes(status)
    if (applicationFilter === 'Decided') return ['approved', 'confirmed', 'rejected', 'declined'].includes(status)
    if (applicationFilter === 'Drafts') return ['draft', 'new'].includes(status)
    return true
  })

  return (
    <div className={`rs-portal ${mobile ? 'rs-mobile-preview' : ''}`}>
      <header className="rs-portal-header">
        <Link className="rs-brand" to="/portal">
          <img className="rs-logo-image" src="/ydaa-logo-full.jpeg" alt="YDAA" />
          <strong>Member portal</strong>
        </Link>
        <label className="rs-dashboard-search">
          <span className="rs-visually-hidden">Search your dashboard</span>
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Search opportunities, programmes..."
            value={dashboardSearch}
            onChange={(event) => setDashboardSearch(event.target.value)}
          />
        </label>
        
        <div className="rs-header-actions">
          <Link
            className="rs-notification-link"
            to="/messages"
            aria-label="Messages"
            title="Messages"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
              <path d="M8 12h.01M12 12h.01M16 12h.01" />
            </svg>
          </Link>
          <Link
            className="rs-notification-link"
            to="/notifications"
            aria-label="Notifications"
            title="Notifications"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
              <path d="M10 21h4" />
            </svg>
          </Link>
          {member ?
          (member.photo ? (
            <img
            className="rs-user-circle"
            style ={{objectFit:'cover'}}
            src={member.photo}
            alt={`${member.first_name} ${member.last_name}`} />
          ) :  (
            <span className="rs-user-circle">
              {member.first_name?.[0]}{member.last_name?.[0]}</span>
          )
         ) : null}
          {member && <span className="rs-header-member-name">{member.first_name}</span>}
          <button className="rs-sign-out" type="button" onClick={signOut}>Sign out</button>
        </div>
      </header>

      <div className="rs-portal-layout">
        {!mobile && <PortalSidebar member={member} onOpenProfile={() => setProfileOpen(true)} />}
        <main className="rs-portal-main">
          <div className="rs-dashboard-intro">
            <div>
              <p className="rs-dashboard-eyebrow">MEMBER DASHBOARD</p>
              <h1>{mobile ? 'Hello' : 'Welcome back'}{member?.first_name ? `, ${member.first_name}` : ''}</h1>
              <p>Here’s what’s happening with your YDAA membership.</p>
            </div>
            <nav className="rs-dashboard-tabs" aria-label="Dashboard shortcuts">
        
              <Link className="active" to="/portal">Overview</Link>
              <Link to="/portal/opportunities">Opportunities</Link>
              <Link to="/portal/programmes">Programmes</Link>
              <Link to="/portal/events">Events</Link>
            </nav>
          </div>
          {loading && <p role="status">Loading your account...</p>}
          {error && (
            <p role="alert">
              {error}{' '}
              {error.toLowerCase().includes('credentials') && <Link to="/login">Sign in</Link>}
            </p>
          )}

          {member && (
            <>
              {news.items[0] && (
                <aside className="rs-portal-announcement">
                  <span className="rs-announcement-mark" aria-hidden="true">i</span>
                  <div>
                    <strong>Latest update</strong>
                    <span>{news.items[0].title}</span>
                  </div>
                  <Link to="/portal/events" aria-label ={`View ${events.title}`}>Read updates <span aria-hidden="true">→</span></Link>
                </aside>
              )}
              {news.error && <p className="rs-portal-news-error" role="alert">{news.error}</p>}

              <section className="rs-dashboard-stats" aria-label="Membership overview">
                <article className="rs-stat-card rs-stat-programmes">
                  <span className="rs-stat-icon" aria-hidden="true">▣</span>
                  <span className="rs-stat-label">Programmes</span>
                  <strong>{programmes.loading ? '—' : programmes.items.length}</strong>
                  <span className="rs-stat-note">Open now</span>
                </article>
                <article className="rs-stat-card rs-stat-opportunities">
                  <span className="rs-stat-icon" aria-hidden="true">◎</span>
                  <span className="rs-stat-label">Opportunities</span>
                  <strong>{opportunities.loading ? '—' : opportunities.items.length}</strong>
                  <span className="rs-stat-note">Open now</span>
                </article>
                <article className="rs-stat-card rs-stat-events">
                  <span className="rs-stat-icon" aria-hidden="true">▣</span>
                  <span className="rs-stat-label">Events</span>
                  <strong>{events.loading ? '—' : events.items.length}</strong>
                  <span className="rs-stat-note">Coming up</span>
                </article>
              </section>

              <div className="rs-member-overview-grid">
                <section className="rs-dashboard-panel rs-membership-panel" id="membership">
                  <div className="rs-membership-panel-heading">
                    <span>Membership</span>
                    <span className={`rs-membership-state${membership ? ' is-active' : ''}`}>
                      {membership ? 'Active' : 'Not active'}
                    </span>
                  </div>
                  {membership ? (
                    <>
                      <h2>{membership.category}</h2>
                      <p className="rs-membership-id">
                        Member ID {member.member_id || 'Pending'}
                        {member.country && <> · {member.country}</>}
                      </p>
                      <div className="rs-membership-validity">
                        <span>Valid until</span><strong>{membership.end_date}</strong>
                      </div>
                      <p className="rs-membership-payment">
                        Payment status <strong>{membership.payment_status}</strong>
                      </p>
                      <Link className="rs-membership-link" to="/membership">Membership details <span aria-hidden="true">→</span></Link>
                    </>
                  ) : (
                    <>
                      <h2>Start your YDAA journey</h2>
                      <p className="rs-membership-id">Connect with young leaders across Africa.</p>
                     <Link className="rs-membership-link" to="/membership">
                        Apply for membership <span aria-hidden="true">→</span>
                    </Link>
                    </>
                  )}
                </section>

                <section className="rs-dashboard-panel" id="applications">
                  <div className="rs-panel-heading">
                    <div>
                      <h2>My applications</h2>
                      <p>Track your recent applications</p>
                    </div>
                    <div className="rs-application-tabs" aria-label="Filter applications">
                      {['All', 'Waiting', 'Decided', 'Drafts'].map((filter) => (
                        <button
                          type="button"
                          key={filter}
                          className={applicationFilter === filter ? 'active' : ''}
                          onClick={() => setApplicationFilter(filter)}
                        >
                          {filter}
                        </button>
                      ))}
                    </div>
                  </div>
                  <ListStatus
                    loading={membershipApplications.loading || programmeApplications.loading}
                    error={membershipApplications.error || programmeApplications.error}
                    hasItems={visibleApplicationRows.length > 0}
                    empty={searchTerm ? 'No applications match your search.' : 'You have not submitted any applications yet.'}
                  />
                  <div className="rs-application-list">
                    {visibleApplicationRows.map((application) => {
                      const status = application.status.toLowerCase()
                      const decided = ['approved', 'confirmed', 'rejected', 'declined'].includes(status)
                      const waiting = ['submitted', 'in_review', 'pending', 'reviewed'].includes(status)
                      const isDraft = ['draft', 'new'].includes(status)
                      const stage = isDraft ? 'Draft' : waiting ? 'In review' : decided ? 'Decision' : 'Submitted'
                      return (
                        <article className="rs-application-item" key={application.id}>
                          <span className={`rs-application-icon${application.kind === 'Programme' ? ' rs-application-icon-programme' : ''}`} aria-hidden="true">
                            {application.kind === 'Programme' ? 'P' : 'M'}
                          </span>
                          <div className="rs-application-copy">
                            <small>{application.kind}</small>
                            <strong>{application.title}</strong>
                            <p>{application.detail}</p>
                          </div>
                          <div className="rs-application-progress" aria-label={`Application stage: ${stage}`}>
                            <span className="complete"><i /></span>
                            <span className={waiting || decided ? 'complete' : ''}><i /></span>
                            <span className={decided ? 'complete' : isDraft ? 'current' : ''}><i /></span>
                            <span className="stage-label">{stage}</span>
                          </div>
                          <span className={`rs-application-status${decided ? ' is-decided' : ''}`}>{application.status}</span>
                        </article>
                      )
                    })}
                  </div>
                  {applicationMessage && <p role="status">{applicationMessage}</p>}
                </section>

                <section className="rs-dashboard-panel rs-profile-summary">
                  <div className="rs-panel-heading">
                    <div>
                      <h2>Complete your profile</h2>
                      <p>Add details to help us personalize your experience.</p>
                    </div>
                  </div>
                  <strong className="rs-profile-percent">{profileCompletion}%</strong>
                  <div
                    className="rs-profile-progress"
                    role="progressbar"
                    aria-label="Profile completeness"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow={profileCompletion}
                  >
                    <span style={{ width: `${profileCompletion}%` }} />
                  </div>
                  <p>{profileCompletion < 100
                    ? `${profileCompletion}% complete. Add your details to help us keep your membership up to date.`
                    : 'Your profile is complete and up to date.'}</p>
                  <a
                    className="rs-dashboard-text-link"
                    href="#profile"
                    onClick={() => setProfileOpen(true)}
                  >
                    Update profile
                  </a>
                </section>
              </div>

              <section className="rs-dashboard-featured rs-dashboard-opportunities">
                <div className="rs-panel-heading">
                  <div>
                    <h2>Opportunities to explore</h2>
                    <p>Find your next way to get involved</p>
                  </div>
                  <Link to="/portal/opportunities">All opportunities <span aria-hidden="true">→</span></Link>
                </div>
                <ListStatus
                  loading={opportunities.loading}
                  error={opportunities.error}
                  hasItems={filteredOpportunities.length > 0}
                  empty={searchTerm ? 'No opportunities match your search.' : 'No open opportunities are available right now.'}
                />
                <OpportunityCards items={filteredOpportunities.slice(0, 3)} />
              </section>

              <div className="rs-dashboard-lower-grid">
                <section className="rs-dashboard-panel rs-dashboard-programmes" id="programmes">
                  <div className="rs-panel-heading">
                    <div>
                      <h2>Programmes</h2>
                      <p>Build skills and grow your network</p>
                    </div>
                    <Link to="/portal/programmes">View all <span aria-hidden="true">→</span></Link>
                  </div>
                  <ListStatus
                    loading={programmes.loading}
                    error={programmes.error}
                    hasItems={filteredProgrammes.length > 0}
                    empty={searchTerm ? 'No programmes match your search.' : 'There are no current programmes.'}
                  />
                  <ProgrammeCards
                    items={filteredProgrammes.slice(0, 3)}
                    appliedIds={allProgrammeApplications.map((item) => item.programme_id)}
                    onApply={startProgrammeApplication}
                    applyingId={applyingProgrammeId}
                  />

                  {selectedProgrammeId !== null && (
  <form
    className="rs-programme-application-form"
    onSubmit={applyToProgramme}
  >
    <h3>
      Apply for {
        programmes.items.find(
          (programme) => programme.programme_id === selectedProgrammeId,
        )?.title || 'this programme'
      }
    </h3>

    <label>
      Why are you interested in this programme?
      <textarea
        required
        maxLength={2000}
        value={programmeApplicationForm.motivation}
        onChange={(event) => setProgrammeApplicationForm((current) => ({
          ...current,
          motivation: event.target.value,
        }))}
      />
    </label>

    <label>
      What relevant experience or skills do you have? (optional)
      <textarea
        maxLength={2000}
        value={programmeApplicationForm.experience}
        onChange={(event) => setProgrammeApplicationForm((current) => ({
          ...current,
          experience: event.target.value,
        }))}
      />
    </label>

    <label>
      What do you hope to achieve?
      <textarea
        required
        maxLength={2000}
        value={programmeApplicationForm.goals}
        onChange={(event) => setProgrammeApplicationForm((current) => ({
          ...current,
          goals: event.target.value,
        }))}
      />
    </label>

    <button
      type="submit"
      disabled={applyingProgrammeId === selectedProgrammeId}
    >
      {applyingProgrammeId === selectedProgrammeId
        ? 'Submitting...'
        : 'Submit application'}
    </button>

    <button
      type="button"
      onClick={() => setSelectedProgrammeId(null)}
    >
      Cancel
    </button>
  </form>
)}

{applicationMessage && <p role="status">{applicationMessage}</p>}
                </section>

                <section className="rs-dashboard-panel rs-upcoming-events" id="events">
                  <div className="rs-panel-heading">
                    <div>
                      <h2>My upcoming events</h2>
                      <p>Stay connected with YDAA activities</p>
                    </div>
                    <Link to="/portal/events">View all <span aria-hidden="true">→</span></Link>
                  </div>
                  <ListStatus
                    loading={events.loading}
                    error={events.error}
                    hasItems={events.items.length > 0}
                    empty="There are no upcoming events at the moment."
                  />
                  {events.items.slice(0, 3).map((event) => {
                    const date = eventDateParts(event.posted_date)
                    return (
                      <article className="rs-member-event-row" key={event.event_id}>
                        <span className="rs-date">
                          <small>{date.month}</small>
                          <strong>{date.day}</strong>
                        </span>
                        <div>
                          <strong>{event.title}</strong>
                          <p>{event.location || 'Location to be announced'}</p>
                        </div>
                        <Link to="/portal/events" aria-label={`View ${event.title}`}>View</Link>
                      </article>
                    )
                  })}
                </section>
              </div>

              <section className="rs-profile-page" id="profile">
                <h2>My profile</h2>
                <div className="rs-profile-layout">
                  <aside className="rs-profile-summary-card">
                    <div className="rs-profile-avatar">
                      {displayedPhoto ? (
                        <img src={displayedPhoto} alt={`${member.first_name} ${member.last_name}`} />
                      ) : (
                        <span>{member.first_name?.[0]}{member.last_name?.[0]}</span>
                      )}
                    </div>
                    <h3>{member.first_name} {member.last_name}</h3>
                    <p>{member.institution ? `${member.institution}, ` : ''}{member.country || 'YDAA member'}</p>
                    <strong>Your profile is {profileCompletion}% complete</strong>
                    <div className="rs-profile-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={profileCompletion}>
                      <span style={{ width: `${profileCompletion}%` }} />
                    </div>
                    <label className="rs-profile-photo-button">
                      {photo ? 'Photo selected' : 'Change photo'}
                      <input
                        type="file"
                        accept=".webp,.jpg,.jpeg,.png"
                        onChange={(event) => setPhoto(event.target.files?.[0] || null)}
                      />
                    </label>
                  </aside>

                  <div className="rs-profile-details-card">
                    {account.roles?.length > 0 && <p className="rs-profile-roles">Roles: {account.roles.join(', ')}</p>}
                    <form onSubmit={saveProfile}>
                      <h3>My details</h3>
                      <div className="rs-profile-fields">
                        {[
                          ['first_name', 'First name'],
                          ['last_name', 'Last name'],
                          ['phone_number', 'Phone number'],
                          ['country', 'Country'],
                          ['institution', member?.account_type === 'partner' ? 'Organisation' : 'Where you work or study'],
                          ['address', 'Town or city'],
                        ].map(([name, label]) => (
                          <label key={name}>
                            {label}
                            <input
                              name={name}
                              value={profileForm?.[name] || ''}
                              onChange={updateProfileField}
                              required={['first_name', 'last_name', 'phone_number', 'address'].includes(name)
                                || (name === 'institution' && member?.account_type === 'partner')}
                            />
                          </label>
                        ))}
                      </div>

                      <label className="rs-profile-email-field">
                        Email
                        <input value={member.email || ''} readOnly />
                      </label>

                      <fieldset className="rs-profile-interests">
                        <legend>My interests</legend>
                        {['Negotiation', 'Trade and AfCFTA', 'Peace and security', 'Climate', 'International law', 'Protocol'].map((interest) => {
                          const selected = String(profileForm?.interests || '').split(',').map((value) => value.trim()).includes(interest)
                          return (
                            <label key={interest}>
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={(event) => {
                                  const current = String(profileForm?.interests || '').split(',').map((value) => value.trim()).filter(Boolean)
                                  const next = event.target.checked
                                    ? [...new Set([...current, interest])]
                                    : current.filter((value) => value !== interest)
                                  setProfileForm((currentForm) => ({ ...currentForm, interests: next.join(', ') }))
                                }}
                              />
                              {interest}
                            </label>
                          )
                        })}
                      </fieldset>

                      <label className="rs-profile-about">
                        About me
                        <textarea name="bio" value={profileForm?.bio || ''} onChange={updateProfileField} placeholder="A few lines that other members will read" />
                      </label>

                      {member?.account_type === 'individual' && (
                        <label className="rs-profile-cv-upload">
                          <input
                            type="file"
                            name="cv"
                            accept=".pdf,.doc,.docx"
                            required={!member?.cv}
                            onChange={(event) => setCvFile(event.target.files?.[0] || null)}
                          />
                          <span aria-hidden="true">↑</span>
                          {cvFile ? cvFile.name : member?.cv ? 'Replace your CV, PDF or Word' : 'Add your CV, PDF or Word'}
                        </label>
                      )}

                      <label className="rs-profile-recommendation">
                        <input
                          type="checkbox"
                          name="recommendation_opt_in"
                          checked={Boolean(profileForm?.recommendation_opt_in)}
                          onChange={(event) =>
                            setProfileForm((current) => ({
                              ...current,
                              recommendation_opt_in: event.target.checked,
                            }))
                          }
                        />
                        Allow member recommendations
                      </label>

                      {profileMessage && <p className="rs-profile-message" role="status">{profileMessage}</p>}
                      <button type="submit" disabled={savingProfile || !profileForm}>
                        {savingProfile ? 'Saving...' : 'Save changes'}
                      </button>
                    </form>
                  </div>
                </div>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
