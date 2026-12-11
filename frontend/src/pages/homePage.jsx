import PublicHeader from '../components/layout/publicLayout'
import SiteFooter from '../components/layout/siteFooter'

export default function HomePage() {
  return (
    <div className="public-site">
      <PublicHeader />

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="hero-badge">Youth Diplomacy Academy of Africa</span>
            <h1>Developing Africa’s next generation of leaders</h1>
            <p>
              Explore programmes, opportunities, events and resources for young
              African leaders.
            </p>
            <div className="hero-actions">
              <a className="button button-gold" href="/membership">
                Become a member
              </a>
              <a className="button button-outline" href="/portal">
                Member sign in
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}