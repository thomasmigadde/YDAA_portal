import '../CSS/dashboard.css'

const events = [
  {
    day: '18',
    month: 'JUN',
    title: 'Youth Leadership Forum',
    detail: 'Kampala · 9:00 AM',
    tag: 'Registration open',
  },
  {
    day: '24',
    month: 'JUN',
    title: 'Community Outreach Day',
    detail: 'Wakiso · 10:00 AM',
    tag: 'In 14 days',
  },
]

const opportunities = [
  {
    type: 'TRAINING',
    title: 'Digital Skills Bootcamp',
    detail: 'Applications close 28 June',
  },
  {
    type: 'FUNDING',
    title: 'Youth Enterprise Grant',
    detail: 'Applications close 04 July',
  },
]

function App() {
  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="YDAA home">
          <span className="brand-mark">Y</span>
          <span className="brand-name">
            YDAA
            <small>MEMBER PORTAL</small>
          </span>
        </a>

        <p className="nav-heading">WORKSPACE</p>
        <nav className="side-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#overview">
            <span className="nav-icon">⌂</span> Overview
          </a>
          <a className="nav-link" href="#membership">
            <span className="nav-icon">ID</span> Membership
          </a>
          <a className="nav-link" href="#events">
            <span className="nav-icon">EV</span> Events
          </a>
          <a className="nav-link" href="#opportunities">
            <span className="nav-icon">OP</span> Opportunities
          </a>
          <a className="nav-link" href="#applications">
            <span className="nav-icon">AP</span> My applications
          </a>
          <a className="nav-link" href="#news">
            <span className="nav-icon">NW</span> News & updates
          </a>
        </nav>

        <div className="sidebar-note">
          <span className="note-icon">?</span>
          <strong>Need a hand?</strong>
          <p>Get help with your membership or account.</p>
          <a href="#support">Contact support <span aria-hidden="true">→</span></a>
        </div>

        <div className="sidebar-footer">
          <span className="avatar avatar-small">AN</span>
          <span className="footer-user">
            Amina N.
            <small>Member</small>
          </span>
          <span className="more-icon" aria-hidden="true">···</span>
        </div>
      </aside>

      <main className="main-area" id="overview">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> Overview</div>
          <div className="topbar-right">
            <span className="today-label">Tuesday, 10 June 2026</span>
            <button className="notification-button" type="button" aria-label="Notifications">
              ♧<i />
            </button>
            <span className="avatar">AN</span>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">YOUR YDAA SPACE</p>
              <h1>Welcome back, Amina <span aria-hidden="true">✦</span></h1>
              <p className="welcome-copy">
                Here’s what’s happening with your membership and community.
              </p>
            </div>
            <a className="primary-button" href="#opportunities">
              Explore opportunities <span aria-hidden="true">→</span>
            </a>
          </section>

          <section className="summary-grid" aria-label="Member summary">
            <article className="summary-card membership-summary" id="membership">
              <div className="summary-top">
                <span className="summary-icon green">ID</span>
                <span className="status-pill"><i /> Active</span>
              </div>
              <p className="card-label">MEMBERSHIP STATUS</p>
              <h2>Youth Member</h2>
              <p className="muted">Member since January 2025</p>
              <a className="card-link" href="#membership-details">
                View membership <span aria-hidden="true">→</span>
              </a>
            </article>

            <article className="summary-card">
              <div className="summary-top">
                <span className="summary-icon purple">EV</span>
                <span className="trend-label">UPCOMING</span>
              </div>
              <p className="card-label">EVENTS</p>
              <h2>2 <small>events</small></h2>
              <p className="muted">You have events coming up</p>
              <a className="card-link" href="#events">
                See your events <span aria-hidden="true">→</span>
              </a>
            </article>

            <article className="summary-card" id="applications">
              <div className="summary-top">
                <span className="summary-icon orange">AP</span>
                <span className="trend-label">IN REVIEW</span>
              </div>
              <p className="card-label">APPLICATIONS</p>
              <h2>1 <small>application</small></h2>
              <p className="muted">Your programme application is pending</p>
              <a className="card-link" href="#application-status">
                Check status <span aria-hidden="true">→</span>
              </a>
            </article>

            <article className="summary-card">
              <div className="summary-top">
                <span className="summary-icon blue">OP</span>
                <span className="trend-label">FOR YOU</span>
              </div>
              <p className="card-label">OPPORTUNITIES</p>
              <h2>4 <small>available</small></h2>
              <p className="muted">Training, grants and more</p>
              <a className="card-link" href="#opportunities">
                Browse opportunities <span aria-hidden="true">→</span>
              </a>
            </article>
          </section>

          <div className="content-grid">
            <section className="panel" id="events">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">SAVE THE DATE</p>
                  <h2>Upcoming events</h2>
                </div>
                <a className="subtle-link" href="#events-list">View all <span aria-hidden="true">→</span></a>
              </div>

              <div className="event-list" id="events-list">
                {events.map((event) => (
                  <article className="event-item" key={event.title}>
                    <div className="date-tile">
                      <strong>{event.day}</strong>
                      <span>{event.month}</span>
                    </div>
                    <div className="item-copy">
                      <h3>{event.title}</h3>
                      <p>{event.detail}</p>
                    </div>
                    <span className="event-tag">{event.tag}</span>
                  </article>
                ))}
              </div>
            </section>

            <section className="panel opportunities-panel" id="opportunities">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">GROW YOUR POTENTIAL</p>
                  <h2>Opportunities for you</h2>
                </div>
                <a className="subtle-link" href="#opportunity-list">View all <span aria-hidden="true">→</span></a>
              </div>

              <div className="opportunity-list" id="opportunity-list">
                {opportunities.map((opportunity) => (
                  <article className="opportunity-item" key={opportunity.title}>
                    <span className="opportunity-type">{opportunity.type}</span>
                    <h3>{opportunity.title}</h3>
                    <p>{opportunity.detail}</p>
                    <a href="#opportunity-details" aria-label={`Learn more about ${opportunity.title}`}>
                      Learn more <span aria-hidden="true">→</span>
                    </a>
                  </article>
                ))}
              </div>
            </section>

            <section className="panel news-panel" id="news">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">FROM THE COMMUNITY</p>
                  <h2>News & updates</h2>
                </div>
                <a className="subtle-link" href="#all-news">All updates <span aria-hidden="true">→</span></a>
              </div>
              <article className="news-item" id="all-news">
                <span className="news-date">10 JUN 2026</span>
                <h3>New opportunities for young leaders</h3>
                <p>See the latest programmes and ways to get involved in your community.</p>
                <a className="card-link" href="#news-details">Read update <span aria-hidden="true">→</span></a>
              </article>
            </section>

            <section className="membership-prompt" id="membership-details">
              <div className="prompt-mark">Y</div>
              <div>
                <p className="eyebrow">YOUR MEMBERSHIP</p>
                <h2>Make the most of being a member</h2>
                <p>Keep your profile up to date to hear about relevant programmes and events.</p>
              </div>
              <a className="secondary-button" href="#profile">View my profile <span aria-hidden="true">→</span></a>
            </section>
          </div>

          <footer className="page-footer" id="support">
            <span>YDAA Member Portal</span>
            <span>Need help? Contact the YDAA team.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App