import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api/api'
import '../CSS/referenceScreens.css'

function useApiList(path) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.get(path)
      .then((result) => {
        if (active) {
          setItems(Array.isArray(result) ? result : [])
          setLoading(false)
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message)
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [path])

  return { items, loading, error }
}

function ListStatus({ loading, error, empty, hasItems }) {
  if (loading) return <p role="status">Loading...</p>
  if (error) return <p role="alert">{error}</p>
  if (!hasItems) return <p>{empty}</p>
  return null
}

const opportunityFilters = [
  ['All', []],
  ['Fellowships', ['fellowship', 'fellow']],
  ['Internships', ['internship', 'intern']],
  ['Scholarships', ['scholarship', 'scholar']],
  ['Calls for papers', ['call for papers', 'paper']],
]

function opportunityCategory(item) {
  const text = `${item.title || ''} ${item.description || ''}`.toLowerCase()
  return opportunityFilters
    .slice(1)
    .find(([, terms]) => terms.some((term) => text.includes(term)))?.[0] || 'Opportunity'
}

function eventDateParts(value) {
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return { month: 'TBC', day: '--' }
  return {
    month: new Intl.DateTimeFormat('en', { month: 'short' }).format(date).toUpperCase(),
    day: new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date),
  }
}

function membershipActionLabel(categoryName) {
  const category = categoryName.toLowerCase()
  if (category.includes('student')) return 'Apply as student'
  if (category.includes('professional')) return 'Apply as professional'
  if (category.includes('partner')) return 'Apply as partner'
  return `Apply for ${categoryName}`
}

function PublicHeader() {
  return (
    <header className="rs-public-header">
      <a className="rs-brand" href="/">
        <span className="rs-logo">YDAA</span>
        <strong>Youth Diplomacy<br />Academy of Africa</strong>
      </a>

      <nav aria-label="Main navigation">
        <Link to="/#about">About</Link>
        <Link to="/programmes">Programmes</Link>
        <Link to="/opportunities">Opportunities</Link>
        <Link to="/events">News</Link>
        <Link to="/events">Events</Link>
        <Link to="/#chapters">Chapters</Link>
      </nav>

      <div className="rs-header-actions">
        <Link className="rs-button rs-button-light" to="/login">Sign in</Link>
        <Link className="rs-button rs-button-dark" to="/membership">Join YDAA</Link>
      </div>
    </header>
  )
}

function PublicFooter() {
  return (
    <footer className="rs-footer">
      <div>
        <strong>Youth Diplomacy Academy of Africa Ltd</strong>
        <p>A company limited by guarantee, Kampala, Uganda</p>
      </div>
      <nav aria-label="Footer navigation">
        <Link to="/portal">Verify membership or certificate</Link>
        <a href="#privacy">Privacy notice</a>
        <a href="#terms">Terms of use</a>
        <a href="#contact">Contact</a>
      </nav>
    </footer>
  )
}

function OpportunityCards({ items = [], memberView = false }) {
  return (
    <div className="rs-card-grid">
      {items.map((item) => (
        <article className="rs-card" key={item.saved_opp_id || item.title}>
          <span className="rs-tag">{opportunityCategory(item)}</span>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          {item.opportunity_date && <p className="rs-opportunity-date">Opportunity date: {item.opportunity_date}</p>}
          <p className="rs-deadline">Deadline: {item.deadline}</p>
          <Link to={memberView ? '/opportunities' : '/login'}>
            {memberView ? 'View opportunity' : 'View and apply'}
          </Link>
        </article>
      ))}
    </div>
  )
}

function ProgrammeCards({ items = [], appliedIds = [], onApply, applyingId = null }) {
  return (
    <div className="rs-card-grid">
      {items.map((programme) => {
        const applied = appliedIds.includes(programme.programme_id)
        return (
          <article className="rs-card" key={programme.programme_id}>
            <span className="rs-tag">Programme</span>
            <h3>{programme.title}</h3>
            <p>{programme.description}</p>
            <p>{programme.start_date} – {programme.end_date}</p>
            {onApply ? (
              <button
                type="button"
                disabled={applied || applyingId === programme.programme_id}
                onClick={() => onApply(programme.programme_id)}
              >
                {applied
                  ? 'Application submitted'
                  : applyingId === programme.programme_id ? 'Applying...' : 'Apply'}
              </button>
            ) : (
              <Link to="/login" state={{ from: '/portal#programmes' }}>Sign in to apply</Link>
            )}
          </article>
        )
      })}
    </div>
  )
}

export function HomeScreen() {
  const opportunities = useApiList('/api/opportunities/')
  const programmes = useApiList('/api/programmes/')

  return (
    <div className="rs-site">
      <PublicHeader />

      <main>
        <section className="rs-hero" id="about">
          <div>
            <span className="rs-tag rs-tag-gold">Membership now open</span>
            <h1>Preparing Africa’s next generation of diplomats</h1>
            <p>
              Join a continental network of young people learning diplomacy,
              negotiation and international relations, and taking part in
              Africa’s integration.
            </p>
            <div className="rs-actions">
              <Link className="rs-button rs-button-gold" to="/membership">Become a member</Link>
              <a className="rs-button rs-button-outline" href="#programmes">Explore programmes</a>
            </div>
          </div>
          <div className="rs-photo-placeholder">
            [Photo: YDAA participants at a simulation]
          </div>
        </section>

        <section className="rs-section" id="benefits">
          <h2>What members get</h2>
          <div className="rs-card-grid rs-four-columns">
            {[
              ['Training and fellowships', 'Courses, bootcamps and fellowships in diplomacy, negotiation and protocol.'],
              ['Opportunities first', 'Scholarships, internships and calls shared with members as they open.'],
              ['Simulations and convenings', 'Model AU and UN sessions, dialogues and summits with practitioners.'],
              ['A continental network', 'Country chapters, alumni and partners across Africa and the diaspora.'],
            ].map(([title, copy]) => (
              <article className="rs-card" key={title}>
                <span className="rs-icon">◎</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="rs-section" id="programmes">
          <div className="rs-section-heading">
            <h2>Programmes</h2>
            <Link to="/programmes">Explore all programmes</Link>
          </div>
          <ListStatus
            loading={programmes.loading}
            error={programmes.error}
            hasItems={programmes.items.length > 0}
            empty="There are no current programmes."
          />
          <ProgrammeCards items={programmes.items} />
        </section>

        <EventsAndNews />

        <section className="rs-section rs-tinted">
          <div className="rs-section-heading">
            <h2>Open opportunities</h2>
            <Link to="/opportunities">See all opportunities</Link>
          </div>
          <ListStatus
            loading={opportunities.loading}
            error={opportunities.error}
            hasItems={opportunities.items.length > 0}
            empty="No open opportunities are available right now."
          />
          <OpportunityCards items={opportunities.items} />
        </section>

        <section className="rs-section" id="chapters">
          <h2>Find your chapter</h2>
          <p>Connect with YDAA members and activities in your country.</p>
          <Link to="/register">Join the YDAA network</Link>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}

export function ProgrammesScreen() {
  const programmes = useApiList('/api/programmes/')

  return (
    <div className="rs-site">
      <PublicHeader />
      <main className="rs-section rs-tinted">
        <div className="rs-section-heading">
          <h1>Programmes</h1>
          <Link to="/membership">Become a member</Link>
        </div>
        <p>Explore current YDAA programmes and apply through your member portal.</p>
        <ListStatus
          loading={programmes.loading}
          error={programmes.error}
          hasItems={programmes.items.length > 0}
          empty="There are no current programmes."
        />
        <ProgrammeCards items={programmes.items} />
      </main>
      <PublicFooter />
    </div>
  )
}

export function OpportunitiesScreen() {
  const opportunities = useApiList('/api/opportunities/')
  const [selectedFilter, setSelectedFilter] = useState('All')
  const filterTerms = opportunityFilters.find(([label]) => label === selectedFilter)?.[1] || []
  const visibleOpportunities = opportunities.items.filter((item) => (
    !filterTerms.length || filterTerms.some((term) => (
      `${item.title || ''} ${item.description || ''}`.toLowerCase().includes(term)
    ))
  ))

  return (
    <div className="rs-site">
      <PublicHeader />
      <main className="rs-section rs-tinted rs-opportunities-page">
        <div className="rs-section-heading">
          <h1>Open opportunities</h1>
          <Link to="/membership">Become a member</Link>
        </div>
        <p>Explore current opportunities published by YDAA.</p>
        <div className="rs-filter-list" role="group" aria-label="Filter opportunities by type">
          {opportunityFilters.map(([label]) => (
            <button
              aria-pressed={selectedFilter === label}
              className={selectedFilter === label ? 'selected' : ''}
              key={label}
              onClick={() => setSelectedFilter(label)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
        <ListStatus
          loading={opportunities.loading}
          error={opportunities.error}
          hasItems={visibleOpportunities.length > 0}
          empty={selectedFilter === 'All'
            ? 'No open opportunities are available right now.'
            : `No ${selectedFilter.toLowerCase()} are available right now.`}
        />
        <OpportunityCards items={visibleOpportunities} />
      </main>
      <PublicFooter />
    </div>
  )
}

function EventsAndNews() {
  const events = useApiList('/api/events/')
  const news = useApiList('/api/news/')
  const [registeredEvents, setRegisteredEvents] = useState([])
  const [registrationMessage, setRegistrationMessage] = useState('')
  const [registeringEvent, setRegisteringEvent] = useState(null)

  async function registerForEvent(eventId) {
    setRegistrationMessage('')
    setRegisteringEvent(eventId)
    try {
      await api.post(`/api/events/${eventId}/register/`, {})
      setRegisteredEvents((current) => current.includes(eventId) ? current : [...current, eventId])
      setRegistrationMessage('You are registered for this event.')
    } catch (error) {
      setRegistrationMessage(error.message)
    } finally {
      setRegisteringEvent(null)
    }
  }

  return (
    <section className="rs-section rs-events-news">
      <div>
        <h2>Upcoming events</h2>
        <ListStatus
          loading={events.loading}
          error={events.error}
          hasItems={events.items.length > 0}
          empty="There are no upcoming events at the moment."
        />
        {events.items.map((event) => {
          const date = eventDateParts(event.deadline)
          return (
            <article className="rs-event-row" key={event.event_id}>
              <span className="rs-date">
                <small>{date.month}</small>
                <strong>{date.day}</strong>
              </span>
              <div>
                <strong>{event.title}</strong>
                <p>{event.location || 'Location to be announced'}</p>
              </div>
              {registeredEvents.includes(event.event_id) ? (
                <span className="rs-status">Registered</span>
              ) : (
                <button
                  type="button"
                  disabled={registeringEvent === event.event_id}
                  onClick={() => registerForEvent(event.event_id)}
                >
                  {registeringEvent === event.event_id ? 'Registering...' : 'Register'}
                </button>
              )}
            </article>
          )
        })}
        {registrationMessage && (
          <p role="status">
            {registrationMessage}
            {registrationMessage.toLowerCase().includes('credentials') && <> <Link to="/login">Sign in</Link></>}
          </p>
        )}
      </div>
      <div>
        <h2>Latest news</h2>
        <ListStatus
          loading={news.loading}
          error={news.error}
          hasItems={news.items.length > 0}
          empty="News from YDAA will appear here."
        />
        {news.items.map((post) => (
          <article className="rs-news-row" key={post.news_id}>
            <div className="rs-news-image" aria-hidden="true">YDAA</div>
            <div>
              <small>{post.publication_date}</small>
              <strong>{post.title}</strong>
              <p>{post.content}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export function EventsNewsScreen() {
  return (
    <div className="rs-site">
      <PublicHeader />
      <main>
        <h1 className="rs-page-title">Events and news</h1>
        <EventsAndNews />
      </main>
      <PublicFooter />
    </div>
  )
}

export function MembershipScreen() {
  const categories = useApiList('/api/membership-categories/')

  return (
    <div className="rs-site">
      <PublicHeader />
      <main className="rs-section rs-tinted rs-membership-page">
        <div className="rs-section-heading">
          <div>
            <h1>Choose your membership</h1>
            <p>Annual fees are shown below. Apply to choose your YDAA chapter.</p>
          </div>
        </div>
        <ListStatus
          loading={categories.loading}
          error={categories.error}
          hasItems={categories.items.length > 0}
          empty="Membership options will appear here when they are available."
        />
        <div className="rs-card-grid">
          {categories.items.map((category) => (
            <article className="rs-card rs-membership-card" key={category.category_id}>
              <h2>{category.category_name}</h2>
              <strong className="rs-price">
                UGX {Number(category.fee).toLocaleString('en-UG', { maximumFractionDigits: 0 })} / yr
              </strong>
              <p>{category.description}</p>
              <Link
                className="rs-button rs-button-dark"
                to={`/membership/apply?category=${category.category_id}`}
                state={{ from: `/membership/apply?category=${category.category_id}` }}
              >
                {membershipActionLabel(category.category_name)}
              </Link>
            </article>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}

export function MembershipApplicationScreen() {
  const [searchParams] = useSearchParams()
  const initialCategory = searchParams.get('category') || ''
  const categories = useApiList('/api/membership-categories/')
  const chapters = useApiList('/api/chapters/')
  const applications = useApiList('/api/membership-applications/')
  const [categoryId, setCategoryId] = useState(initialCategory)
  const [chapterId, setChapterId] = useState('')
  const [application, setApplication] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const requiresLogin = applications.error.toLowerCase().includes('credentials')

  async function submitApplication(event) {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')
    try {
      const result = await api.post('/api/membership-applications/', {
        category_id: Number(categoryId),
        chapter_id: Number(chapterId),
      })
      setApplication(result)
      setMessage('Your membership application has been submitted.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rs-site">
      <PublicHeader />
      <main className="rs-section rs-tinted rs-membership-page">
        <h1>Apply for membership</h1>
        {applications.loading && <p role="status">Checking your account...</p>}
        {requiresLogin && (
          <p>
            Sign in or create an account to submit an application.{' '}
            <Link to="/login" state={{ from: `/membership/apply?category=${categoryId}` }}>Sign in</Link>
            {' · '}
            <Link to="/register" state={{ from: `/membership/apply?category=${categoryId}` }}>Create account</Link>
          </p>
        )}
        {applications.error && !requiresLogin && <p role="alert">{applications.error}</p>}
        {applications.items.map((item) => (
          <article className="rs-card" key={item.application_id}>
            <strong>{item.category_name}</strong> · {item.chapter_name} · {item.status}
          </article>
        ))}
        {application && (
          <article className="rs-card" role="status">
            {application.category_name} · {application.chapter_name} · {application.status}
          </article>
        )}
        {!applications.loading && !requiresLogin && !applications.error && !application &&
          !applications.items.some((item) => ['submitted', 'approved', 'more_information'].includes(item.status)) && (
          <form className="rs-card" onSubmit={submitApplication}>
            {message && <p role="alert">{message}</p>}
            <ListStatus
              loading={categories.loading || chapters.loading}
              error={categories.error || chapters.error}
              hasItems={categories.items.length > 0 && chapters.items.length > 0}
              empty="Membership categories and chapters must be configured before you can apply."
            />
            <label>
              Membership category
              <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} required>
                <option value="">Select a category</option>
                {categories.items.map((category) => (
                  <option value={category.category_id} key={category.category_id}>
                    {category.category_name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Chapter
              <select value={chapterId} onChange={(event) => setChapterId(event.target.value)} required>
                <option value="">Select a chapter</option>
                {chapters.items.map((chapter) => (
                  <option value={chapter.chapter_id} key={chapter.chapter_id}>
                    {chapter.chapter_name} ({chapter.region})
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" disabled={submitting || !categories.items.length || !chapters.items.length}>
              {submitting ? 'Submitting...' : 'Submit application'}
            </button>
          </form>
        )}
      </main>
      <PublicFooter />
    </div>
  )
}

function PortalSidebar({ member, onOpenProfile }) {
  return (
    <aside className="rs-sidebar">
      <p className="rs-sidebar-label">WORKSPACE</p>
      <nav aria-label="Member portal">
        {[
          ['Dashboard', '/portal'],
          ['Opportunities', '/opportunities'],
          ['Programmes', '#programmes'],
          ['My applications', '#applications'],
          ['Events', '/events'],
        ].map(([label, href], index) => (
          <a className={index === 0 ? 'active' : ''} href={href} key={label}>{label}</a>
        ))}
      </nav>
      <p className="rs-sidebar-label">ACCOUNT</p>
      <nav aria-label="Account navigation">
        <a href="#membership">My membership</a>
        <a href="#profile" onClick={onOpenProfile}>My profile</a>
      </nav>
      {member && (
        <div className="rs-sidebar-profile">
          <span className="rs-sidebar-avatar">
            {member.first_name?.[0] || ''}{member.last_name?.[0] || ''}
          </span>
          <span>
            <strong>{member.first_name} {member.last_name}</strong>
            <small>{member.email}</small>
          </span>
        </div>
      )}
    </aside>
  )
}

export function MemberDashboard({ mobile = false }) {
  const navigate = useNavigate()
  const [account, setAccount] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [profileForm, setProfileForm] = useState(null)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [dashboardSearch, setDashboardSearch] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const opportunities = useApiList('/api/opportunities/')
  const programmes = useApiList('/api/programmes/')
  const events = useApiList('/api/events/')
  const news = useApiList('/api/news/')
  const membershipApplications = useApiList('/api/membership-applications/')
  const programmeApplications = useApiList('/api/programme-applications/')
  const [applyingProgrammeId, setApplyingProgrammeId] = useState(null)
  const [applicationMessage, setApplicationMessage] = useState('')
  const [submittedProgrammeApplications, setSubmittedProgrammeApplications] = useState([])

  useEffect(() => {
    let active = true
    api.get('/api/me/')
      .then((result) => {
        if (active) {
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
  }, [])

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
      const result = await api.patch('/api/me/', profileForm)
      setAccount(result)
      setProfileMessage('Profile updated.')
    } catch (requestError) {
      setProfileMessage(requestError.message)
    } finally {
      setSavingProfile(false)
    }
  }

  function updateProfileField(event) {
    setProfileForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function applyToProgramme(programmeId) {
    setApplyingProgrammeId(programmeId)
    setApplicationMessage('')
    try {
      const application = await api.post('/api/programme-applications/', {
        programme_id: programmeId,
      })
      setSubmittedProgrammeApplications((current) => [...current, application])
      setApplicationMessage('Your programme application has been submitted.')
    } catch (requestError) {
      setApplicationMessage(requestError.message)
    } finally {
      setApplyingProgrammeId(null)
    }
  }

  const member = account?.user
  const membership = account?.membership
  const profileFields = [
    member?.first_name,
    member?.last_name,
    member?.phone_number,
    member?.address,
    member?.country,
    member?.institution,
    member?.bio,
    member?.interests,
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
          <Link className="rs-notification-link" to="/events" aria-label="View events and news">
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
              <a className="active" href="/portal">Overview</a>
              <a href="/opportunities">Opportunities</a>
              <a href="/portal#programmes">Programmes</a>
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
                  <Link to="/events">Read updates <span aria-hidden="true">→</span></Link>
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
                      <Link className="rs-membership-link" to="/membership">Explore membership <span aria-hidden="true">→</span></Link>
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
                  <Link to="/opportunities">All opportunities <span aria-hidden="true">→</span></Link>
                </div>
                <ListStatus
                  loading={opportunities.loading}
                  error={opportunities.error}
                  hasItems={filteredOpportunities.length > 0}
                  empty={searchTerm ? 'No opportunities match your search.' : 'No open opportunities are available right now.'}
                />
                <OpportunityCards items={filteredOpportunities.slice(0, 3)} memberView />
              </section>

              <div className="rs-dashboard-lower-grid">
                <section className="rs-dashboard-panel rs-dashboard-programmes" id="programmes">
                  <div className="rs-panel-heading">
                    <div>
                      <h2>Programmes</h2>
                      <p>Build skills and grow your network</p>
                    </div>
                    <Link to="/programmes">View all <span aria-hidden="true">→</span></Link>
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
                    onApply={applyToProgramme}
                    applyingId={applyingProgrammeId}
                  />
                </section>

                <section className="rs-dashboard-panel rs-upcoming-events" id="events">
                  <div className="rs-panel-heading">
                    <div>
                      <h2>My upcoming events</h2>
                      <p>Stay connected with YDAA activities</p>
                    </div>
                    <Link to="/events">View all <span aria-hidden="true">→</span></Link>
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
                        <Link to="/events" aria-label={`View ${event.title}`}>View</Link>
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
                          required={['first_name', 'last_name', 'phone_number', 'address'].includes(name)}
                        />
                      </label>
                    ))}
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

export function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [reviewNotes, setReviewNotes] = useState({})
  const [reviewingId, setReviewingId] = useState(null)
  const [selectedChapter, setSelectedChapter] = useState('')
  const opportunities = useApiList('/api/opportunities/')

  useEffect(() => {
    let active = true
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
        <label className="rs-admin-chapter">
          Chapter
          <select value={selectedChapter} onChange={(event) => setSelectedChapter(event.target.value)}>
            <option value="">All chapters</option>
            {chapterOptions.map((chapterName) => (
              <option value={chapterName} key={chapterName}>{chapterName}</option>
            ))}
          </select>
        </label>
      </header>

      <div className="rs-admin-layout">
        <aside className="rs-sidebar">
          <nav aria-label="Admin navigation">
            {[
              ['Overview', '#overview'],
              ['Members', '#members'],
              ['Programmes and applications', '/programmes'],
              ['Opportunities', '#open-calls'],
              ['News and pages', '/events'],
              ['Communications', '/events'],
              ['Events', '/events'],
              ['Payments', '#overview'],
              ['Chapters and roles', '#members'],
              ['Settings and audit log', '#overview'],
            ].map(([item, href], index) => (
              <a className={index === 0 ? 'active' : ''} href={href} key={item}>{item}</a>
            ))}
          </nav>
        </aside>

        <main className="rs-admin-main">
          <div className="rs-section-heading" id="overview">
            <h1>Overview</h1>
            <button type="button" onClick={exportApplications}>Download applications</button>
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
                loading={opportunities.loading}
                error={opportunities.error}
                hasItems={opportunities.items.length > 0}
                empty="No open opportunities are available."
              />
              {opportunities.items.slice(0, 4).map((opportunity) => (
                <div className="rs-admin-opportunity-row" key={opportunity.saved_opp_id}>
                  <strong>{opportunity.title}</strong>
                  <span>Deadline: {opportunity.deadline}</span>
                </div>
              ))}
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}