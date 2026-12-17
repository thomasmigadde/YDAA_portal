import { useState } from 'react'
import '../CSS/referenceScreens.css'

const opportunities = [
  {
    type: 'Fellowship',
    title: '[Programme name] Diplomacy Fellowship',
    detail: 'Virtual · 12 weeks · Open to members',
  },
  {
    type: 'Simulation',
    title: '[City] Model African Union',
    detail: 'In person · 3 days · All chapters',
  },
  {
    type: 'Internship',
    title: '[Partner] Youth Policy Internship',
    detail: 'Hybrid · 10 weeks · Applications open',
  },
  {
    type: 'Scholarship',
    title: '[University] Regional Studies Scholarship',
    detail: 'Full-time · For eligible YDAA members',
  },
  {
    type: 'Call for papers',
    title: 'Policy briefs on youth and regional integration',
    detail: 'Remote · Published by YDAA',
  },
]

function PublicHeader() {
  return (
    <header className="rs-public-header">
      <a className="rs-brand" href="/">
        <span className="rs-logo">YDAA</span>
        <strong>Youth Diplomacy<br />Academy of Africa</strong>
      </a>

      <nav aria-label="Main navigation">
        <a href="#about">About</a>
        <a href="#programmes">Programmes</a>
        <a href="/opportunities">Opportunities</a>
        <a href="/events">News</a>
        <a href="/events">Events</a>
        <a href="#chapters">Chapters</a>
      </nav>

      <div className="rs-header-actions">
        <a className="rs-button rs-button-light" href="/register">Sign in</a>
        <a className="rs-button rs-button-dark" href="/membership">Join YDAA</a>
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
        <a href="/portal">Verify membership or certificate</a>
        <a href="#privacy">Privacy notice</a>
        <a href="#terms">Terms of use</a>
        <a href="#contact">Contact</a>
      </nav>
    </footer>
  )
}

function OpportunityCards({ items = opportunities }) {
  return (
    <div className="rs-card-grid">
      {items.map((item) => (
        <article className="rs-card" key={item.title}>
          <span className="rs-tag">{item.type}</span>
          <h3>{item.title}</h3>
          <p>{item.detail}</p>
          <p className="rs-deadline">Deadline: [date]</p>
          <a href="/register">View and apply</a>
        </article>
      ))}
    </div>
  )
}

export function HomeScreen() {
  return (
    <div className="rs-site">
      <PublicHeader />

      <main>
        <section className="rs-hero">
          <div>
            <span className="rs-tag rs-tag-gold">Membership now open</span>
            <h1>Preparing Africa’s next generation of diplomats</h1>
            <p>
              Join a continental network of young people learning diplomacy,
              negotiation and international relations, and taking part in
              Africa’s integration.
            </p>
            <div className="rs-actions">
              <a className="rs-button rs-button-gold" href="/membership">Become a member</a>
              <a className="rs-button rs-button-outline" href="#programmes">Explore programmes</a>
            </div>
          </div>
          <div className="rs-photo-placeholder">
            [Photo: YDAA participants at a simulation]
          </div>
        </section>

        <section className="rs-section" id="programmes">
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

        <EventsAndNews />

        <section className="rs-section rs-tinted">
          <div className="rs-section-heading">
            <h2>Open opportunities</h2>
            <a href="/opportunities">See all opportunities</a>
          </div>
          <OpportunityCards />
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}

export function OpportunitiesScreen() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const filters = ['All', 'Fellowships', 'Internships', 'Scholarships', 'Calls for papers']
  const categoryByFilter = {
    Fellowships: 'Fellowship',
    Internships: 'Internship',
    Scholarships: 'Scholarship',
    'Calls for papers': 'Call for papers',
  }
  const filteredOpportunities =
    selectedCategory === 'All'
      ? opportunities
      : opportunities.filter(
          (item) => item.type === categoryByFilter[selectedCategory],
        )

  return (
    <div className="rs-site">
      <PublicHeader />
      <main className="rs-section rs-tinted rs-opportunities-page">
        <div className="rs-section-heading">
          <h1>Open opportunities</h1>
          <a href="/membership">Become a member</a>
        </div>
        <p>Explore fellowships, internships, scholarships and calls.</p>
        <div className="rs-filter-list" aria-label="Opportunity categories">
          {filters.map((filter) => (
            <button
              type="button"
              className={selectedCategory === filter ? 'selected' : ''}
              aria-pressed={selectedCategory === filter}
              key={filter}
              onClick={() => setSelectedCategory(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
        <OpportunityCards items={filteredOpportunities} />
      </main>
      <PublicFooter />
    </div>
  )
}

function EventsAndNews() {
  return (
    <section className="rs-section rs-events-news">
      <div>
        <h2>Upcoming events</h2>
        {['[Event title]', '[Event title]', '[Event title]'].map((title, index) => (
          <article className="rs-event-row" key={`${title}-${index}`}>
            <span className="rs-date"><small>[MON]</small><strong>00</strong></span>
            <div><strong>{title}</strong><p>[Venue or Online] · [Chapter]</p></div>
            <a href="/register">Register</a>
          </article>
        ))}
      </div>
      <div>
        <h2>Latest news</h2>
        {[
          '[News headline about a YDAA programme or partnership]',
          '[News headline about a chapter launch]',
          '[News headline about an alumni achievement]',
        ].map((title) => (
          <article className="rs-news-row" key={title}>
            <div className="rs-news-image">[Image]</div>
            <div><small>[date]</small><strong>{title}</strong></div>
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
      <main><EventsAndNews /></main>
      <PublicFooter />
    </div>
  )
}

export function MembershipScreen() {
  const categories = [
    ['Student member', 'UGX [FEE] / yr', 'Enrolled students aged 18–35.', 'Apply as student'],
    ['Young professional', 'UGX [FEE] / yr', 'Working young people aged 18–35.', 'Apply as professional'],
    ['Institutional partner', 'By agreement', 'Universities, missions and organisations working with YDAA.', 'Apply as partner'],
  ]

  return (
    <div className="rs-site">
      <PublicHeader />
      <main className="rs-section rs-tinted rs-membership-page">
        <h1>Choose your membership</h1>
        <p>Pay by MTN or Airtel Mobile Money, Visa or Mastercard. Membership runs for 12 months.</p>
        <div className="rs-card-grid">
          {categories.map(([title, price, copy, button]) => (
            <article className="rs-card rs-membership-card" key={title}>
              <h2>{title}</h2>
              <strong className="rs-price">{price}</strong>
              <p>{copy}</p>
              <a className="rs-button rs-button-dark" href="/register">{button}</a>
            </article>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}

function PortalSidebar() {
  return (
    <aside className="rs-sidebar">
      <nav aria-label="Member portal">
        {[
          ['Dashboard', '/portal'],
          ['My profile', '/portal#profile'],
          ['My membership', '/portal#membership'],
          ['Programmes', '/portal#programmes'],
          ['Opportunities', '/opportunities'],
          ['My applications', '/portal#applications'],
          ['Events and certificates', '/events'],
          ['Member directory', '/portal#directory'],
          ['My chapter', '/portal#chapter'],
          ['Resource library', '/portal#resources'],
        ].map(([label, href], index) => (
          <a className={index === 0 ? 'active' : ''} href={href} key={label}>{label}</a>
        ))}
      </nav>
    </aside>
  )
}

export function MemberDashboard({ mobile = false }) {
  return (
    <div className={`rs-portal ${mobile ? 'rs-mobile-preview' : ''}`}>
      <header className="rs-portal-header">
        <a className="rs-brand" href="/portal">
          <span className="rs-logo">YDAA</span><strong>Member portal</strong>
        </a>
        <span className="rs-user-circle">AM</span>
      </header>

      <div className="rs-portal-layout">
        {!mobile && <PortalSidebar />}
        <main className="rs-portal-main">
          {mobile ? (
            <h1>Hello, [First name]</h1>
          ) : (
            <>
              <h1>Welcome back, [First name]</h1>
              <div className="rs-announcement">
                <strong>Announcement:</strong> [Pinned announcement from the secretariat]
                <a href="#announcement">Read more</a>
              </div>
            </>
          )}

          <div className="rs-portal-top-grid">
            <article className="rs-membership-preview" id="membership">
              <span>Membership <b>Active</b></span>
              <h2>Young professional</h2>
              <p>Member ID YDAA-UG-2026-00000 · Uganda chapter</p>
              <p>Valid until [date]</p>
              {mobile && <div className="rs-qr">▦</div>}
              <div className="rs-actions">
                <a className="rs-button rs-button-gold" href="#card">Download card</a>
                <a className="rs-button rs-button-outline" href="#renew">Renew</a>
              </div>
            </article>

            {!mobile && (
              <>
                <article className="rs-card">
                  <h2>My applications</h2>
                  <p>[Fellowship name] <span className="rs-status">Shortlisted</span></p>
                  <p>[Simulation name] <span className="rs-status">Submitted</span></p>
                  <p>[Internship name] <span className="rs-status">Draft</span></p>
                  <a href="#applications">View all applications</a>
                </article>
                <article className="rs-card">
                  <h2>Complete your profile</h2>
                  <div className="rs-progress"><span /></div>
                  <p>70% complete. Add your CV and areas of interest.</p>
                  <a href="#profile">Update profile</a>
                </article>
              </>
            )}
          </div>

          {mobile ? (
            <>
              <article className="rs-card rs-mobile-actions">
                <a href="#renew">Renew membership</a>
                <a href="#certificates">My certificates</a>
              </article>
              <article className="rs-card">
                <h2>Closing soon</h2>
                <p><strong>[Fellowship name]</strong><br /><span className="rs-deadline">Deadline: [date]</span></p>
                <hr />
                <p><strong>[Internship name]</strong><br /><span className="rs-deadline">Deadline: [date]</span></p>
              </article>
              <article className="rs-card">
                <h2>Latest from YDAA</h2>
                <p>[Announcement or news headline]</p>
              </article>
            </>
          ) : (
            <>
              <div className="rs-section-heading">
                <h2>Recommended for you</h2><a href="/opportunities">All opportunities</a>
              </div>
              <OpportunityCards />
              <article className="rs-card rs-upcoming">
                <div><h2>My upcoming events</h2><strong>[Event title]</strong><p>[date] · [Venue or Online]</p></div>
                <a className="rs-button rs-button-light" href="/events">Add to calendar</a>
                <a className="rs-button rs-button-light" href="/events">My ticket (QR)</a>
              </article>
            </>
          )}
        </main>
      </div>
    </div>
  )
}

export function AdminDashboard() {
  return (
    <div className="rs-admin">
      <header className="rs-admin-header">
        <a className="rs-brand" href="/admin"><span className="rs-logo">YDAA</span><strong>Admin console</strong></a>
        <span>Chapter&nbsp;&nbsp; <button type="button">All chapters</button></span>
      </header>

      <div className="rs-admin-layout">
        <aside className="rs-sidebar">
          <nav aria-label="Admin navigation">
            {['Overview', 'Members', 'Programmes and applications', 'Opportunities', 'News and pages', 'Communications', 'Events', 'Payments', 'Chapters and roles', 'Settings and audit log'].map((item, index) => (
              <a className={index === 0 ? 'active' : ''} href={`#${index}`} key={item}>{item}</a>
            ))}
          </nav>
        </aside>

        <main className="rs-admin-main">
          <div className="rs-section-heading">
            <h1>Overview</h1>
            <div className="rs-actions">
              <button className="rs-button rs-button-light" type="button">Export to Excel</button>
              <button className="rs-button rs-button-dark" type="button">Send newsletter</button>
            </div>
          </div>

          <div className="rs-metrics">
            {[
              ['Active members', '[ ]', 'Across all chapters'],
              ['New applications', '[ ]', 'Awaiting review'],
              ['Renewals due', '[ ]', 'Next 30 days'],
              ['Revenue this year', '[ ]', 'UGX, all payments'],
            ].map(([title, value, note]) => (
              <article className="rs-card" key={title}>
                <small>{title}</small><strong className="rs-metric-value">{value}</strong><small>{note}</small>
              </article>
            ))}
          </div>

          <article className="rs-card rs-application-queue">
            <h2>Membership applications awaiting review</h2>
            <div className="rs-table-wrap">
              <table>
                <thead><tr><th>Applicant</th><th>Category</th><th>Chapter</th><th>Payment</th><th>Action</th></tr></thead>
                <tbody>
                  {[
                    ['[Applicant name]', 'Student member', 'Uganda', 'Paid · Mobile Money'],
                    ['[Applicant name]', 'Young professional', 'Kenya', 'Paid · Card'],
                    ['[Applicant name]', 'Student member', 'Ghana', 'Pending'],
                    ['[Applicant name]', 'Institutional partner', 'Diaspora', 'Invoice sent'],
                  ].map((row, index) => (
                    <tr key={index}>
                      {row.map((cell) => <td key={cell}>{cell}</td>)}
                      <td><button className="rs-approve" type="button">Approve</button> <button type="button">Ask for info</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </main>
      </div>
    </div>
  )
}