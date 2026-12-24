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
  const [selectedProgrammeId, setSelectedProgrammeId] = useState(null)
  const initial = {
    motivation:'',
    experience:'',
    goals:'',

  }
  const [programmeApplicationForm, setProgrammeApplicationForm] = useState({...initial})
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

      const result = await api.patch('/api/me/', formData)
      setAccount(result)
      setCvFile(null)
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
  const totalApplicationCount = membershipApplications.items.length + allProgrammeApplications.length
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

  return (
    <div className={`rs-portal ${mobile ? 'rs-mobile-preview' : ''}`}>
      <header className="rs-portal-header">
        <Link className="rs-brand" to="/portal">
          <span className="rs-logo">YDAA</span><strong>Member portal</strong>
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
          <span className="rs-user-circle">
            {member ? `${member.first_name?.[0] || ''}${member.last_name?.[0] || ''}` : 'Y'}
          </span>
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
                <article className="rs-stat-card rs-stat-membership">
                  <span className="rs-stat-icon" aria-hidden="true">M</span>
                  <span className="rs-stat-label">Membership</span>
                  <strong>{membership ? 'Active' : 'Not active'}</strong>
                  <span className="rs-stat-note">{membership?.category || 'Your YDAA status'}</span>
                </article>
                <article className="rs-stat-card rs-stat-applications">
                  <span className="rs-stat-icon" aria-hidden="true">A</span>
                  <span className="rs-stat-label">My applications</span>
                  <strong>{membershipApplications.loading || programmeApplications.loading ? '—' : totalApplicationCount}</strong>
                  <span className="rs-stat-note">Submitted applications</span>
                </article>
                <article className="rs-stat-card rs-stat-opportunities">
                  <span className="rs-stat-icon" aria-hidden="true">O</span>
                  <span className="rs-stat-label">Opportunities</span>
                  <strong>{opportunities.loading ? '—' : opportunities.items.length}</strong>
                  <span className="rs-stat-note">Available to explore</span>
                </article>
                <article className="rs-stat-card rs-stat-programmes">
                  <span className="rs-stat-icon" aria-hidden="true">P</span>
                  <span className="rs-stat-label">Programmes</span>
                  <strong>{programmes.loading ? '—' : programmes.items.length}</strong>
                  <span className="rs-stat-note">Open YDAA programmes</span>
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
                    <span className="rs-panel-count">
                      {membershipApplications.items.length + allProgrammeApplications.length}
                    </span>
                  </div>
                  <ListStatus
                    loading={membershipApplications.loading || programmeApplications.loading}
                    error={membershipApplications.error || programmeApplications.error}
                    hasItems={filteredMembershipApplications.length + filteredProgrammeApplications.length > 0}
                    empty={searchTerm ? 'No applications match your search.' : 'You have not submitted any applications yet.'}
                  />
                  <div className="rs-application-list">
                    {filteredMembershipApplications.map((application) => (
                      <article className="rs-application-item" key={`membership-${application.application_id}`}>
                        <span className="rs-application-icon" aria-hidden="true">M</span>
                        <div>
                          <strong>{application.category_name || 'Membership application'}</strong>
                          <p>{application.chapter_name || 'YDAA membership'}</p>
                        </div>
                        <span className="rs-application-status">{application.status}</span>
                      </article>
                    ))}
                    {filteredProgrammeApplications.map((application) => (
                      <article className="rs-application-item" key={`programme-${application.application_id}`}>
                        <span className="rs-application-icon rs-application-icon-programme" aria-hidden="true">P</span>
                        <div>
                          <strong>{application.programme_title || `Programme ${application.programme_id}`}</strong>
                          <p>Programme application</p>
                        </div>
                        <span className="rs-application-status">{application.status}</span>
                      </article>
                    ))}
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
                    const date = eventDateParts(event.deadline)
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

              <details
                className="rs-dashboard-profile"
                id="profile"
                open={profileOpen}
                onToggle={(event) => setProfileOpen(event.currentTarget.open)}
              >
                <summary>
                  <span><strong>My profile</strong><small>Update your contact details and interests</small></span>
                  <span className="rs-profile-email">{member.email}</span>
                </summary>
                <div className="rs-profile-content">
                  {account.roles?.length > 0 && <p>Roles: {account.roles.join(', ')}</p>}
                  <form onSubmit={saveProfile}>
                    {[
                      ['first_name', 'First name'],
                      ['last_name', 'Last name'],
                      ['phone_number', 'Phone number'],
                      ['address', 'Address'],
                      ['country', 'Country'],
                      ['institution', 'Institution'],
                    ].map(([name, label]) => (
                      <label key={name}>
                        {label}
                        <input
                          name={name}
                          value={profileForm?.[name] || ''}
                          onChange={updateProfileField}
                          required={['first_name', 'last_name', 'phone_number', 'address'].includes(name)
                            || (name === 'institution' && member?.account_type==='partner')}
                        />
                      </label>
                    ))}
                      {member?.account_type === 'individual' && (
                      <label>
                        CV (PDF, DOC, or DOCX; maximum 5 MB)
                        <input
                          type="file"
                          name="cv"
                          accept=".pdf,.doc,.docx"
                          required={!member?.cv}
                          onChange={(event) =>
                            setCvFile(event.target.files?.[0] || null)
                          }
                        />
                        {member?.cv && (
                          <a
                            href={member.cv}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View current CV
                          </a>
                        )}
                      </label>
                    )}
                    <label>
                      Bio
                      <textarea name="bio" value={profileForm?.bio || ''} onChange={updateProfileField} />
                    </label>
                    <label>
                      Interests
                      <textarea name="interests" value={profileForm?.interests || ''} onChange={updateProfileField} />
                    </label>
                    {profileMessage && <p role="status">{profileMessage}</p>}
                    <button type="submit" disabled={savingProfile || !profileForm}>
                      {savingProfile ? 'Saving...' : 'Save profile'}
                    </button>
                  </form>
                </div>
              </details>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
