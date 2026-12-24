import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../api/api'
import '../CSS/referenceScreens.css'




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

export function membershipActionLabel(categoryName) {
  const category = categoryName.toLowerCase()
  if (category.includes('student')) return 'Apply as student'
  if (category.includes('professional')) return 'Apply as professional'
  if (category.includes('partner')) return 'Apply as partner'
  return `Apply for ${categoryName}`
}

export function PublicHeader() {
  return (
    <header className="rs-public-header">
      <a className="rs-brand" href="/">
        <span className="rs-logo">YDAA</span>
        <strong>Youth Diplomacy<br />Academy of Africa</strong>
      </a>

      <nav aria-label="Main navigation">
        <Link to="/#about">Home</Link>
        <Link to="/programmes">Programmes</Link>
        <Link to="/opportunities">Opportunities</Link>
        <Link to="/events">Events</Link>
      </nav>

      <div className="rs-header-actions">
        <Link className="rs-button rs-button-light" to="/login">Sign in</Link>
        <Link className="rs-button rs-button-dark" to="/register">Join YDAA</Link>
      </div>
    </header>
  )
}

export function PublicFooter() {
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

export function OpportunityCards({ items = [] }) {
  const location = useLocation()
  const isPortalListing =
  location.pathname ==='/portal'  ||
    location.pathname.startsWith('/portal/')

  return (
    <div className="rs-card-grid">
      {items.map((item) => {
        const applyPath =
          `/portal/opportunities/${item.saved_opp_id}/apply`

        return (
          <article
            className="rs-card"
            key={item.saved_opp_id || item.title}
          >
            {item.poster && (
              <img
                className="rs-poster"
                src={item.poster}
                alt={`${item.title} poster`}
                loading="lazy"
              />
            )}
            <span className="rs-tag">{opportunityCategory(item)}</span>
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
          </article>
        )
      })}
    </div>
  )
}

export function ProgrammeCards({ items = [], appliedIds = [], onApply, applyingId = null }) {
  const location = useLocation()
  const isPortalListing =
  location.pathname ==='/portal'  ||
    location.pathname.startsWith('/portal/')
  return (
    <div className="rs-card-grid">
      {items.map((programme) => {
        const applyPath =
       `/portal/programmes/${programme.programme_id}/apply`
        const applied = appliedIds.includes(programme.programme_id)
        return (
          <article className="rs-card" key={programme.programme_id}>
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
  // Keep your existing Apply button here.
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
          const date = eventDateParts(event.deadline)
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
  return (
    <aside className="rs-sidebar">
      <p className="rs-sidebar-label">WORKSPACE</p>
      <nav aria-label="Member portal">
        {[
          ['Dashboard', '/portal'],
          ['Opportunities', '/portal/opportunities'],
          ['Programmes', '/portal/programmes'],
          ['My applications', '#applications'],
          ['Events', '/portal/events'],
        ].map(([label, href], index) => (
          <a 
          className={index === 0 ? 'active' : ''} 
          href={href} 
          key={label}
          >
            {label}
            </a>
        ))}
      </nav>
      <p className="rs-sidebar-label">ACCOUNT</p>
      <nav aria-label="Account navigation">
        <a href="#membership"
        onClick={(event) =>{
          event.preventDefault()
          const section = document.getElementById('membership')

          if(section){
            section.scrollIntoView({behavior: 'smooth',block:'start'})
          }
        }}
        
        >My membership</a>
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


