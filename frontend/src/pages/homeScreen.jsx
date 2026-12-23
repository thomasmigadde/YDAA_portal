import { Link } from 'react-router-dom'
import { PublicFooter, PublicHeader, useApiList } from './ReferenceScreens'

export function HomeScreen() {
  const opportunities = useApiList('/api/opportunities/')
  const programmes = useApiList('/api/programmes/')

  return (
    <div className="rs-site">
      <PublicHeader />

      <main>
        <section className="rs-hero" id="about">
          <div>

            <h1>Preparing Africa’s next generation of diplomats</h1>
            <p>
              Join a continental network of young people learning diplomacy,
              negotiation and international relations, and taking part in
              Africa’s integration.
            </p>
            <div className="rs-actions">
              <Link className="rs-button rs-button-gold" to="/register">Become a member</Link>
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

        
      </main>

      <PublicFooter />
    </div>
  )
}
