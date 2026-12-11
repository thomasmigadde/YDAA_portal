import { useState } from 'react'
import './App.css'

const benefits = [
  {
    icon: '◎',
    title: 'Training and fellowships',
    copy: 'Courses, bootcamps and fellowships in diplomacy, negotiation and protocol.',
  },
  {
    icon: '✦',
    title: 'Opportunities first',
    copy: 'Scholarships, internships and calls shared with members as they open.',
  },
  {
    icon: '◉',
    title: 'Simulations and convenings',
    copy: 'Model AU and UN sessions, dialogues and summits with practitioners.',
  },
  {
    icon: '⌖',
    title: 'A continental network',
    copy: 'Country chapters, alumni and partners across Africa and the diaspora.',
  },
]

const opportunities = [
  {
    category: 'Fellowship',
    title: '[Programme name] Diplomacy Fellowship',
    detail: 'Virtual · 12 weeks · Open to members',
    deadline: '[date]',
  },
  {
    category: 'Simulation',
    title: '[City] Model African Union',
    detail: 'In person · 3 days · All chapters',
    deadline: '[date]',
  },
  {
    category: 'Call for papers',
    title: 'Policy briefs on youth and regional integration',
    detail: 'Remote · Published by YDAA',
    deadline: '[date]',
  },
]

const events = [
  { day: '00', month: '[MON]', title: '[Event title]', detail: '[Venue or Online] · [Chapter]' },
  { day: '00', month: '[MON]', title: '[Event title]', detail: '[Venue or Online] · [Chapter]' },
  { day: '00', month: '[MON]', title: '[Event title]', detail: '[Venue or Online] · [Chapter]' },
]

const news = [
  '[News headline about a YDAA programme or partnership]',
  '[News headline about a chapter launch]',
  '[News headline about an alumni achievement]',
]

function Brand({ inverse = false }) {
  return (
    <a className={`brand${inverse ? ' brand-inverse' : ''}`} href="/" aria-label="YDAA home">
      <span className="brand-mark">YDAA</span>
      <span className="brand-copy">Youth Diplomacy<br />Academy of Africa</span>
    </a>
  )
}

function PublicHeader() {
  return (
    <header className="public-header">
      <Brand />
      <nav className="public-nav" aria-label="Main navigation">
        <a href="#about">About</a>
        <a href="#programmes">Programmes</a>
        <a href="#opportunities">Opportunities</a>
        <a href="#news">News</a>
        <a href="#events">Events</a>
        <a href="#chapters">Chapters</a>
      </nav>
      <div className="header-actions">
        <a className="button button-outline button-small" href="/portal">Sign in</a>
        <a className="button button-primary button-small" href="/membership">Join YDAA</a>
      </div>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div>
        <strong>Youth Diplomacy Academy of Africa Ltd</strong>
        <p>A company limited by guarantee, Kampala, Uganda</p>
      </div>
      <nav aria-label="Footer navigation">
        <a href="/portal">Verify a membership or certificate</a>
        <a href="#privacy">Privacy notice</a>
        <a href="#terms">Terms of use</a>
        <a href="#contact">Contact</a>
      </nav>
    </footer>
  )
}

function SectionTitle({ eyebrow, title, action, href = '#opportunities' }) {
  return (
    <div className="section-title">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
      </div>
      {action && <a className="text-link" href={href}>{action} <span aria-hidden="true">→</span></a>}
    </div>
  )
}

function HomePage() {
  const [filter, setFilter] = useState('All')
  const filters = ['All', 'Fellowships', 'Internships', 'Scholarships', 'Calls for papers']
  const filterCategory = {
    Fellowships: 'fellowship',
    Internships: 'internship',
    Scholarships: 'scholarship',
    'Calls for papers': 'call for papers',
  }
  const shownOpportunities = filter === 'All'
    ? opportunities
    : opportunities.filter((item) => item.category.toLowerCase().includes(filterCategory[filter]))

  return (
    <div className="public-site">
      <PublicHeader />
      <main>
        <section className="hero" id="about">
          <div className="hero-copy">
            <span className="hero-badge">Membership now open</span>
            <h1>Preparing Africa’s next generation of diplomats</h1>
            <p>
              Join a continental network of young people learning diplomacy,
              negotiation and international relations, and taking part in Africa’s integration.
            </p>
            <div className="hero-actions">
              <a className="button button-gold" href="/membership">Become a member</a>
              <a className="button button-hero-outline" href="#programmes">Explore programmes</a>
            </div>
          </div>
          <div className="hero-art" role="img" aria-label="YDAA participants at a diplomacy simulation">
            <div className="hero-art-orbit orbit-one" />
            <div className="hero-art-orbit orbit-two" />
            <div className="hero-art-center">
              <span>YDAA</span>
              <strong>Diplomacy<br />starts with you.</strong>
            </div>
            <span className="hero-art-caption">A new generation. A shared future.</span>
          </div>
        </section>

        <section className="section benefits-section" id="programmes">
          <SectionTitle title="What members get" />
          <div className="benefit-grid">
            {benefits.map((benefit) => (
              <article className="benefit-card" key={benefit.title}>
                <span className="benefit-icon" aria-hidden="true">{benefit.icon}</span>
                <h3>{benefit.title}</h3>
                <p>{benefit.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section opportunity-section" id="opportunities">
          <SectionTitle title="Open opportunities" action="See all opportunities" />
          <div className="filter-row" aria-label="Filter opportunities">
            {filters.map((item) => (
              <button
                className={`filter-chip${filter === item ? ' selected' : ''}`}
                key={item}
                type="button"
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="opportunity-grid">
            {shownOpportunities.map((item) => (
              <article className="opportunity-card" key={item.title}>
                <span className="category-label">{item.category}</span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
                <p className="deadline">Deadline: {item.deadline}</p>
                <a className="text-link" href="/portal">View and apply <span aria-hidden="true">→</span></a>
              </article>
            ))}
          </div>
        </section>

        <section className="section community-section">
          <div className="events-column" id="events">
            <SectionTitle title="Upcoming events" action="All events" href="/portal#events" />
            <div className="event-stack">
              {events.map((event, index) => (
                <article className="public-event" key={`${event.title}-${index}`}>
                  <div className="event-date"><span>{event.month}</span><strong>{event.day}</strong></div>
                  <div className="event-info"><h3>{event.title}</h3><p>{event.detail}</p></div>
                  <a href="/portal#events">Register</a>
                </article>
              ))}
            </div>
          </div>
          <div className="news-column" id="news">
            <SectionTitle title="Latest news" action="All news" href="/portal#news" />
            <div className="news-stack">
              {news.map((headline) => (
                <article className="public-news" key={headline}>
                  <div className="news-image" aria-hidden="true">YDAA</div>
                  <div><span>[date]</span><h3>{headline}</h3></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section membership-section" id="chapters">
          <SectionTitle title="Choose your membership" />
          <p className="membership-intro">
            Pay by MTN or Airtel Mobile Money, Visa or Mastercard. Membership runs for 12 months.
          </p>
          <div className="membership-grid">
            <MembershipCard title="Student member" price="UGX [FEE] / yr" copy="Enrolled students aged 18–35." label="Apply as student" />
            <MembershipCard title="Young professional" price="UGX [FEE] / yr" copy="Working young people aged 18–35." label="Apply as professional" />
            <MembershipCard title="Institutional partner" price="By agreement" copy="Universities, missions and organisations working with YDAA." label="Apply as partner" />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}

function MembershipCard({ title, price, copy, label }) {
  return (
    <article className="membership-card">
      <h3>{title}</h3>
      <strong>{price}</strong>
      <p>{copy}</p>
      <a className="button button-primary" href="/portal">{label}</a>
    </article>
  )
}

function PortalHeader() {
  return (
    <header className="portal-header">
      <Brand inverse />
      <div className="portal-header-actions">
        <button className="icon-button" type="button" aria-label="Notifications">♧</button>
        <span className="user-initials">AM</span>
      </div>
    </header>
  )
}

function PortalNav() {
  const links = [
    ['Dashboard', '#dashboard'],
    ['My profile', '#profile'],
    ['My membership', '#membership'],
    ['Programmes', '#programmes'],
    ['Opportunities', '#opportunities'],
    ['My applications', '#applications'],
    ['Events and certificates', '#events'],
    ['Member directory', '#directory'],
    ['My chapter', '#chapter'],
    ['Resource library', '#resources'],
  ]
  return (
    <aside className="portal-sidebar">
      <nav aria-label="Member navigation">
        {links.map(([label, href], index) => (
          <a className={index === 0 ? 'active' : ''} href={href} key={label}>{label}</a>
        ))}
      </nav>
    </aside>
  )
}

function PortalPage() {
  const [saved, setSaved] = useState([])
  const toggleSaved = (title) => {
    setSaved((current) => current.includes(title)
      ? current.filter((item) => item !== title)
      : [...current, title])
  }

  return (
    <div className="portal-page">
      <PortalHeader />
      <div className="portal-layout">
        <PortalNav />
        <main className="portal-content" id="dashboard">
          <div className="portal-welcome">
            <div><p className="eyebrow">MEMBER PORTAL</p><h1>Welcome back, <span>[First name]</span></h1></div>
            <a className="button button-outline button-small" href="/membership">View membership options</a>
          </div>
          <div className="announcement">
            <p><strong>Announcement:</strong> [Pinned announcement from the secretariat, e.g. a call closing soon]</p>
            <a href="#news">Read more</a>
          </div>

          <section className="portal-summary-grid">
            <article className="portal-membership-card" id="membership">
              <div className="membership-card-top"><span>Membership</span><span className="active-pill">Active</span></div>
              <h2>Young professional</h2>
              <p>Member ID YDAA-UG-2026-0000 · Uganda chapter</p>
              <p>Valid until [date]</p>
              <div className="card-actions">
                <button className="button button-gold button-small" type="button">Download card</button>
                <a className="button button-hero-outline button-small" href="/membership">Renew</a>
              </div>
            </article>
            <article className="portal-white-card" id="applications">
              <h2>My applications</h2>
              <ApplicationRow name="[Fellowship name]" status="Shortlisted" />
              <ApplicationRow name="[Simulation name]" status="Submitted" />
              <ApplicationRow name="[Internship name]" status="Draft" />
              <a className="text-link" href="#applications">View all applications</a>
            </article>
            <article className="portal-white-card profile-progress" id="profile">
              <h2>Complete your profile</h2>
              <div className="progress-track"><span /></div>
              <p><strong>70% complete.</strong> Add your CV and areas of interest to get matched to opportunities.</p>
              <a className="text-link" href="#profile">Update profile</a>
            </article>
          </section>

          <section className="portal-section" id="opportunities">
            <SectionTitle title="Recommended for you" action="All opportunities" href="/" />
            <div className="recommended-grid">
              {['Fellowship', 'Internship', 'Scholarship'].map((type, index) => {
                const title = ['[Opportunity matched to your interests]', '[Opportunity matched to your interests]', '[Opportunity matched to your interests]'][index]
                return (
                  <article className="recommendation-card" key={type}>
                    <span className="category-label">{type}</span>
                    <h3>{title}</h3>
                    <p className="deadline">Deadline: [date]</p>
                    <div className="card-actions">
                      <a className="button button-primary button-small" href="/">Apply</a>
                      <button
                        className={`button button-outline button-small${saved.includes(type) ? ' saved' : ''}`}
                        type="button"
                        aria-pressed={saved.includes(type)}
                        onClick={() => toggleSaved(type)}
                      >
                        {saved.includes(type) ? 'Saved' : 'Save'}
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>

          <section className="portal-event-panel" id="events">
            <div><h2>My upcoming events</h2><h3>[Event title]</h3><p>[date] · [Venue or Online]</p></div>
            <div className="card-actions">
              <button className="button button-outline button-small" type="button">Add to calendar</button>
              <button className="button button-outline button-small" type="button">My ticket (QR)</button>
            </div>
          </section>
          <a className="portal-admin-link" href="/admin">Admin console</a>
        </main>
      </div>
    </div>
  )
}

function ApplicationRow({ name, status }) {
  return <div className="application-row"><span>{name}</span><span className={`application-status status-${status.toLowerCase()}`}>{status}</span></div>
}

function AdminPage() {
  const [chapter, setChapter] = useState('All chapters')
  const adminLinks = ['Overview', 'Members', 'Programmes and applications', 'Opportunities', 'News and pages', 'Communications', 'Events', 'Payments', 'Chapters and roles', 'Settings and audit log']
  return (
    <div className="admin-page">
      <header className="admin-header">
        <Brand inverse />
        <div className="admin-chapter-select">
          <label htmlFor="chapter-select">Chapter</label>
          <select id="chapter-select" value={chapter} onChange={(event) => setChapter(event.target.value)}>
            <option>All chapters</option><option>Uganda</option><option>Kenya</option><option>Ghana</option>
          </select>
        </div>
      </header>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <nav aria-label="Admin navigation">
            {adminLinks.map((item, index) => <a className={index === 0 ? 'active' : ''} href={index ? `#${item.toLowerCase().replaceAll(' ', '-')}` : '#overview'} key={item}>{item}</a>)}
          </nav>
        </aside>
        <main className="admin-content" id="overview">
          <div className="admin-title-row">
            <h1>Overview</h1>
            <div className="card-actions">
              <button className="button button-outline button-small" type="button">Export to Excel</button>
              <button className="button button-primary button-small" type="button">Send newsletter</button>
            </div>
          </div>
          <section className="metric-grid" aria-label="Overview metrics">
            <MetricCard title="Active members" value="[ ]" detail={`Across ${chapter.toLowerCase()}`} />
            <MetricCard title="New applications" value="[ ]" detail="Awaiting review" />
            <MetricCard title="Renewals due" value="[ ]" detail="Next 30 days" />
            <MetricCard title="Revenue this year" value="[ ]" detail="UGX, all payments" />
          </section>
          <section className="admin-panel review-panel">
            <div className="admin-panel-heading"><h2>Membership applications awaiting review</h2><a href="#open-queue">Open queue</a></div>
            <div className="table-scroll">
              <table>
                <thead><tr><th>Applicant</th><th>Category</th><th>Chapter</th><th>Payment</th><th>Action</th></tr></thead>
                <tbody>
                  {[
                    ['[Applicant name]', 'Student member', 'Uganda', 'Paid · Mobile Money'],
                    ['[Applicant name]', 'Young professional', 'Kenya', 'Paid · Card'],
                    ['[Applicant name]', 'Student member', 'Ghana', 'Pending'],
                    ['[Applicant name]', 'Institutional partner', 'Diaspora', 'Invoice sent'],
                  ].map((row, index) => (
                    <tr key={`${row[1]}-${index}`}>
                      {row.map((cell) => <td key={cell}>{cell}</td>)}
                      <td><div className="table-actions"><button type="button">Approve</button><button type="button">Ask for info</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <div className="admin-bottom-grid">
            <section className="admin-panel">
              <h2>Members by chapter</h2>
              <div className="chart-placeholder"><span>Bar chart: active members per country chapter</span></div>
            </section>
            <section className="admin-panel">
              <h2>Open calls</h2>
              <div className="open-call"><strong>[Fellowship name]</strong><span>[n] applications · closes [date]</span></div>
              <div className="open-call"><strong>[Simulation name]</strong><span>[n] applications · closes [date]</span></div>
            </section>
          </div>
          <a className="portal-admin-link" href="/portal">Member portal</a>
        </main>
      </div>
    </div>
  )
}

function MetricCard({ title, value, detail }) {
  return <article className="metric-card"><h2>{title}</h2><strong>{value}</strong><p>{detail}</p></article>
}

function MembershipPage() {
  return (
    <div className="public-site membership-page">
      <PublicHeader />
      <main className="membership-page-content">
        <SectionTitle title="Choose your membership" />
        <p className="membership-intro">Pay by MTN or Airtel Mobile Money, Visa or Mastercard. Membership runs for 12 months.</p>
        <div className="membership-grid">
          <MembershipCard title="Student member" price="UGX [FEE] / yr" copy="Enrolled students aged 18–35." label="Apply as student" />
          <MembershipCard title="Young professional" price="UGX [FEE] / yr" copy="Working young people aged 18–35." label="Apply as professional" />
          <MembershipCard title="Institutional partner" price="By agreement" copy="Universities, missions and organisations working with YDAA." label="Apply as partner" />
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}

function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  if (path === '/admin') return <AdminPage />
  if (path === '/portal' || path === '/dashboard') return <PortalPage />
  if (path === '/membership') return <MembershipPage />
  return <HomePage />
}

export default App
