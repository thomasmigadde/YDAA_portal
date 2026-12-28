import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../api/api'
import '../CSS/referenceScreens.css'
import {
  FaWhatsapp,
  FaXTwitter,
  FaTiktok,
  FaYoutube,
  }  from 'react-icons/fa6'

import {
  FaHouse,
FaBriefcase,
FaGraduationCap,
FaClipboardList,
FaCalendarDays,
FaIdCard,
FaUser,}  from 'react-icons/fa6'  




export function useApiList(path) {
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

export function ListStatus({ loading, error, empty, hasItems }) {
  if (loading) return <p role="status">Loading...</p>
  if (error) return <p role="alert">{error}</p>
  if (!hasItems) return <p>{empty}</p>
  return null
}

export const opportunityFilters = [
  ['All', ''],
  ['Fellowships', 'fellowship'],
  ['Internships', 'internship'],
  ['Scholarships', 'scholarship'],
  ['Calls for papers', 'call_for_papers'],
  ['Other','other'],
]

export function opportunityCategory(item) {
  return opportunityFilters.find(
    ([,value])=>value && value===item.category,
  )?.[0] || 'Other'
}

export function eventDateParts(value) {
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return { month: 'TBC', day: '--' }
  return {
    month: new Intl.DateTimeFormat('en', { month: 'short' }).format(date).toUpperCase(),
    day: new Intl.DateTimeFormat('en', { day: '2-digit' }).format(date),
  }
}

export function eventCategory(event) {
  const source = `${event.title || ''} ${event.description || ''}`.toLowerCase()
  if (/dialogue|dialog|conversation/.test(source)) return 'Dialogue'
  if (/talk|career|briefing|lecture|panel/.test(source)) return 'Talk'
  if (/workshop|training|negotiation/.test(source)) return 'Workshop'
  return 'Event'
}

export function membershipActionLabel(categoryName) {
  const category = categoryName.toLowerCase()
  if (category.includes('student')) return 'Apply as student'
  if (category.includes('professional')) return 'Apply as professional'
  if (category.includes('partner')) return 'Apply as partner'
  return `Apply for ${categoryName}`
}

export function PublicHeader({ activePath, memberUser, memberMode = false }) {
  const location = useLocation()
  const currentPath = activePath || location.pathname
  const memberInitials = [
    memberUser?.first_name?.[0],
    memberUser?.last_name?.[0],
  ].filter(Boolean).join('').toUpperCase()

  return (
    <header className="rs-public-header">
      <Link className="rs-brand" to="/">
        <img
          className={`rs-logo-image${' rs-programmes-logo-image'
            }`}
          src={
             '/ydaa-logo-full.jpeg'}
            
          alt="Youth Diplomacy Academy of Africa"
        />
      </Link>

      <nav aria-label="Main navigation">
        {[
          ['Home', '/#about', '/'],
          ['Programmes', '/programmes', '/programmes'],
          ['Opportunities', '/opportunities', '/opportunities'],
          ['Events', '/events', '/events'],
        ].map(([label, href, path]) => (
          <Link
            to={href}
            key={label}
            className={currentPath === path ? 'active' : ''}
            aria-current={currentPath === path ? 'page' : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="rs-header-actions">
        {memberMode || memberUser ? (
          <>
            <span className="rs-member-header-avatar" aria-hidden="true">
              {memberInitials || memberUser?.username?.slice(0, 2).toUpperCase() || 'M'}
            </span>
            <span className="rs-member-header-name">
              {memberUser?.first_name || memberUser?.username || 'Member'}
            </span>
            <Link className="rs-button rs-button-light" to="/portal">My dashboard</Link>
          </>
        ) : (
          <>
            <Link className="rs-button rs-button-light" to="/login">Sign in</Link>
            <Link className="rs-button rs-button-dark" to="/register">Join YDAA</Link>
          </>
        )}
      </div>
    </header>
  )
}

export function PublicFooter() {
  return (
    <footer className="rs-footer rs-contact-footer" id="contact">
      <div className="rs-contact-details">
        <h2>Contact Us</h2>
      </div>

      <div className="rs-social-links" aria-label="Follow and contact us">
        <a
          className="rs-social-link"
          href="https://wa.me/256768845396"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with us on WhatsApp"
        >
          <FaWhatsapp aria-hidden="true" />
        </a>
        <a
          className="rs-social-link"
          href="https://x.com/yourhandle"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow us on X"
        >
          <FaXTwitter aria-hidden="true" />
        </a>
        <a
          className="rs-social-link"
          href="https://www.tiktok.com/@yourhandle"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow us on TikTok"
        >
          <FaTiktok aria-hidden="true" />
        </a>
        <a
          className="rs-social-link"
          href="https://www.youtube.com/@yourchannel"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit our YouTube channel"
        >
          <FaYoutube aria-hidden="true" />
        </a>
      </div>
    </footer>
  )
}

export function OpportunityCards({ items = [], variant = 'default' }) {
  const location = useLocation()
  const [savedIds, setSavedIds] = useState([])
  const isPortalListing =
    location.pathname === '/portal' ||
    location.pathname.startsWith('/portal/')

  return (
    <div className={`rs-card-grid${variant === 'directory' ? ' rs-opportunity-directory-grid' : ''}`}>
      {items.map((item) => {
        const applyPath = `/portal/opportunities/${item.saved_opp_id}/apply`
        const category = opportunityCategory(item)
        const categoryClass = category.toLowerCase().replace(/\s+/g, '-')
        const saved = savedIds.includes(item.saved_opp_id)
        const deadlineDate = item.deadline
          ? new Date(`${item.deadline}T00:00:00`)
          : null
        const deadline = deadlineDate && !Number.isNaN(deadlineDate.getTime())
          ? new Intl.DateTimeFormat('en', {
              day: 'numeric',
              month: 'long',
            }).format(deadlineDate)
          : null

        return (
          <article
            className={`rs-card${variant === 'directory' ? ' rs-opportunity-card' : ''}`}
            key={item.saved_opp_id || item.title}
          >
            {variant === 'directory' ? (
              <>
                <div className={`rs-opportunity-art rs-opportunity-art--${categoryClass}`}>
                  {item.poster ? (
                    <img
                      src={item.poster}
                      alt={`${item.title} poster`}
                      loading="lazy"
                    />
                  ) : (
                    <span className="rs-opportunity-art-symbol" aria-hidden="true" />
                  )}
                </div>
                <div className="rs-opportunity-card-content">
                  <div className="rs-programme-card-meta">
                    <span className="rs-tag">{category}</span>
                    <span className="rs-programme-deadline">
                      {deadline ? `Closes ${deadline}` : 'Open all year'}
                    </span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  {item.opportunity_date && (
                    <p className="rs-opportunity-date">
                      Opportunity date: {item.opportunity_date}
                    </p>
                  )}
                  <div className="rs-programme-card-actions">
                    {isPortalListing ? (
                      <Link to={applyPath}>Apply</Link>
                    ) : (
                      <Link to="/login" state={{ from: applyPath }}>Apply</Link>
                    )}
                    <button
                      className={`rs-programme-save${saved ? ' is-saved' : ''}`}
                      type="button"
                      aria-pressed={saved}
                      onClick={() =>
                        setSavedIds((current) =>
                          saved
                            ? current.filter((id) => id !== item.saved_opp_id)
                            : [...current, item.saved_opp_id],
                        )
                      }
                    >
                      {saved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                {item.poster && (
                  <img
                    className="rs-poster"
                    src={item.poster}
                    alt={`${item.title} poster`}
                    loading="lazy"
                  />
                )}
                <span className="rs-tag">{category}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                {item.opportunity_date && (
                  <p className="rs-opportunity-date">
                    Opportunity date: {item.opportunity_date}
                  </p>
                )}
                <p className="rs-deadline">Deadline: {item.deadline}</p>
                {isPortalListing ? (
                  <Link to={applyPath}>Apply</Link>
                ) : (
                  <Link to="/login" state={{ from: applyPath }}>
                    Sign in to apply
                  </Link>
                )}
              </>
            )}
          </article>
        )
      })}
    </div>
  )
}

const eventFilters = [
  ['All', ''],
  ['Workshops', 'Workshop'],
  ['Talks', 'Talk'],
  ['Dialogues', 'Dialogue'],
]

export function EventsDirectory() {
  const events = useApiList('/api/events/')
  const location = useLocation()
  const [selectedFilter, setSelectedFilter] = useState('All')
  const [savedIds, setSavedIds] = useState([])
  const selectedCategory = eventFilters.find(([label]) => label === selectedFilter)?.[1] || ''
  const visibleEvents = events.items.filter(
    (event) => !selectedCategory || eventCategory(event) === selectedCategory,
  )
  const isPortalListing = location.pathname.startsWith('/portal/')

  return (
    <>
      <div className="rs-programmes-heading rs-events-heading">
        <div>
          <h1>Events</h1>
          <p>Meet your chapter in person, or join online.</p>
        </div>
        <div className="rs-filter-list" role="group" aria-label="Filter events by type">
          {eventFilters.map(([label]) => (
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
      </div>
      <ListStatus
        loading={events.loading}
        error={events.error}
        hasItems={visibleEvents.length > 0}
        empty={selectedFilter === 'All'
          ? 'There are no upcoming events at the moment.'
          : `There are no ${selectedFilter.toLowerCase()} scheduled right now.`}
      />
      <div className="rs-card-grid rs-event-directory-grid">
        {visibleEvents.map((event) => {
          const category = eventCategory(event)
          const date = new Date(`${event.posted_date}T00:00:00`)
          const dateLabel = Number.isNaN(date.getTime())
            ? 'Date to be announced'
            : new Intl.DateTimeFormat('en', {
                day: 'numeric',
                month: 'long',
              }).format(date)
          const registrationPath = `/portal/events/${event.event_id}/register`
          const saved = savedIds.includes(event.event_id)

          return (
            <article className="rs-card rs-event-card" key={event.event_id}>
              <div className={`rs-event-art rs-event-art--${category.toLowerCase()}${event.poster ?  ' rs-event-art-has-poster':''}`}>
                {event.poster ? (
                  <img src={event.poster} alt={`${event.title} poster`} loading="lazy" />
                ) : (
                  <span className="rs-event-art-symbol" aria-hidden="true" />
                )}
              </div>
              <div className="rs-event-card-content">
                <div className="rs-programme-card-meta">
                  <span className="rs-tag">{category}</span>
                  <span className="rs-programme-deadline">{dateLabel}</span>
                </div>
                <h3>{event.title}</h3>
                <p>{event.description}</p>
                {event.location && <p className="rs-event-location">{event.location}</p>}
                <div className="rs-programme-card-actions">
                  {isPortalListing ? (
                    <Link to={registrationPath}>Register</Link>
                  ) : (
                    <Link to="/login" state={{ from: registrationPath }}>Register</Link>
                  )}
                  <button
                    className={`rs-programme-save${saved ? ' is-saved' : ''}`}
                    type="button"
                    aria-pressed={saved}
                    onClick={() =>
                      setSavedIds((current) =>
                        saved
                          ? current.filter((id) => id !== event.event_id)
                          : [...current, event.event_id],
                      )
                    }
                  >
                    {saved ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </>
  )
}

export function programmeCategory(programme) {
  const explicitCategory = [
    programme.category,
    programme.programme_type,
    programme.programme_category,
  ].find((category) => typeof category === 'string' && category.trim())
  const source = `${explicitCategory || ''} ${programme.title || ''} ${programme.description || ''}`.toLowerCase()

  if (/fellowship|mentor/.test(source)) return 'Fellowship'
  if (/simulation|model|dialogue|afcfta/.test(source)) return 'Simulation'
  return 'Training'
}

export function ProgrammeCards({
  items = [],
  appliedIds = [],
  onApply,
  applyingId = null,
  variant = 'default',
}) {
  const location = useLocation()
  const [savedIds, setSavedIds] = useState([])
  const isPortalListing =
    location.pathname === '/portal' ||
    location.pathname.startsWith('/portal/')

  return (
    <div className={`rs-card-grid${variant === 'directory' ? ' rs-programme-directory-grid' : ''}`}>
      {items.map((programme) => {
        const applyPath = `/portal/programmes/${programme.programme_id}/apply`
        const applied = appliedIds.includes(programme.programme_id)
        const category = programmeCategory(programme)
        const saved = savedIds.includes(programme.programme_id)

        return (
          <article
            className={`rs-card${variant === 'directory' ? ' rs-programme-card' : ''}`}
            key={programme.programme_id}
          >
            {variant === 'directory' ? (
              <>
                <div className={`rs-programme-art rs-programme-art--${category.toLowerCase()}`}>
                  {programme.poster ? (
                    <img
                      src={programme.poster}
                      alt={`${programme.title} poster`}
                      loading="lazy"
                    />
                  ) : (
                    <span className="rs-programme-art-symbol" aria-hidden="true" />
                  )}
                </div>
                <div className="rs-programme-card-content">
                  <div className="rs-programme-card-meta">
                    <span className="rs-tag">{category}</span>
                    <span className="rs-programme-deadline">
                      {programme.end_date
                        ? `Closes ${new Intl.DateTimeFormat('en', {
                            day: 'numeric',
                            month: 'long',
                          }).format(new Date(`${programme.end_date}T00:00:00`))}`
                        : 'Open all year'}
                    </span>
                  </div>
                  <h3>{programme.title}</h3>
                  <p>{programme.description}</p>
                  <div className="rs-programme-card-actions">
                    {onApply ? (
                      <button
                        type="button"
                        disabled={applied || applyingId === programme.programme_id}
                        onClick={() => onApply(programme.programme_id)}
                      >
                        {applied
                          ? 'Application submitted'
                          : applyingId === programme.programme_id
                            ? 'Applying...'
                            : 'Apply'}
                      </button>
                    ) : isPortalListing ? (
                      <Link to={applyPath}>Apply</Link>
                    ) : (
                      <Link to="/login" state={{ from: applyPath }}>Apply</Link>
                    )}
                    <button
                      className={`rs-programme-save${saved ? ' is-saved' : ''}`}
                      type="button"
                      aria-pressed={saved}
                      onClick={() =>
                        setSavedIds((current) =>
                          saved
                            ? current.filter((id) => id !== programme.programme_id)
                            : [...current, programme.programme_id],
                        )
                      }
                    >
                      {saved ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                {programme.poster && (
                  <img
                    className="rs-poster"
                    src={programme.poster}
                    alt={`${programme.title} poster`}
                    loading="lazy"
                  />
                )}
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
                      : applyingId === programme.programme_id
                        ? 'Applying...'
                        : 'Apply'}
                  </button>
                ) : isPortalListing ? (
                  <Link to={applyPath}>Apply</Link>
                ) : (
                  <Link to="/login" state={{ from: applyPath }}>
                    Sign in to apply
                  </Link>
                )}
              </>
            )}
          </article>
        )
      })}
    </div>
  )
}






export function EventsAndNews() {
  const events = useApiList('/api/events/')
  const news = useApiList('/api/news/')
  const navigate = useNavigate()
  const location = useLocation()
  const isPortalEventsPage = 
  location.pathname ==='/portal'  || 
  location.pathname.startsWith('/portal/')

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
        {events.poster && (
            <img
              className="rs-event-poster"
              src={events.poster}
              alt={`${events.title} poster`}
              loading="lazy"
            />
          )}
        {events.items.map((event) => {
          const date = eventDateParts(event.posted_date)
          const registrationPath =
            `/portal/events/${event.event_id}/register`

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

              {isPortalEventsPage ? (
                <Link to={registrationPath}>Register</Link>
              ) : (
                <Link to="/login" state={{ from: registrationPath }}>
                  Sign in to register
                </Link>
              )}
            </article>
          )
        })}
        
        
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



export function PortalSidebar({ member, onOpenProfile }) {
  const location = useLocation()
  const workspaceLinks = [
    { label: 'Dashboard', href: '/portal', Icon: FaHouse },
    { label: 'Opportunities', href: '/portal/opportunities', Icon: FaBriefcase },
    { label: 'Programmes', href: '/portal/programmes', Icon: FaGraduationCap },
    { label: 'My applications', href: '#applications', Icon: FaClipboardList },
    { label: 'Events', href: '/portal/events', Icon: FaCalendarDays },
  ]

  return (
    <aside className="rs-sidebar">
      <p className="rs-sidebar-label">WORKSPACE</p>
      <nav aria-label="Member portal">
        {workspaceLinks.map(({ label, href, Icon }, index) => (
          <a
            className={
              (href === '/portal' && location.pathname === '/portal')
              || (href !== '/portal' && (location.pathname === href || location.hash === href))
                ? 'active'
                : ''
            }
            href={href}
            key={label}
          >
            <span className="rs-sidebar-icon-wrap">
              <Icon className="rs-sidebar-icon" aria-hidden="true" />
            </span>
            <span>{label}</span>
          </a>
        ))}
      </nav>

      <p className="rs-sidebar-label">ACCOUNT</p>
      <nav aria-label="Account navigation">
        <a
          href="#membership"
          onClick={(event) => {
            event.preventDefault()
            document.getElementById('membership')?.scrollIntoView({
              behavior: 'smooth',
              block: 'start',
            })
          }}
        >
          <span className="rs-sidebar-icon-wrap">
            <FaIdCard className="rs-sidebar-icon" aria-hidden="true" />
          </span>
          <span>My membership</span>
        </a>
        <a href="#profile" onClick={onOpenProfile}>
          <span className="rs-sidebar-icon-wrap">
            <FaUser className="rs-sidebar-icon" aria-hidden="true" />
          </span>
          <span>My profile</span>
        </a>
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


