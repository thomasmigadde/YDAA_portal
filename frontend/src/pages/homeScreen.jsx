import { Link } from 'react-router-dom'
import { PublicHeader, useApiList, eventDateParts } from './ReferenceScreens'

export function HomeScreen() {
  const events = useApiList('/api/events/')
  const upcomingEvents = events.items.slice(0, 3)

  return (
    <div className="rs-site rs-home-page">
      <PublicHeader />

      <main>
        <section className="rs-hero" id="about">
          <div className="rs-hero-copy">
            <h1>Preparing Africa’s<br />next generation<br />of diplomats</h1>
            <p>
              Join a continental network of young people learning diplomacy,
              negotiation and international relations, and taking part in
              Africa’s integration.
            </p>
            <div className="rs-actions">
              <Link className="rs-button rs-button-gold" to="/register">Become a member</Link>
              <Link className="rs-button rs-button-outline" to="/membership">See our programmes</Link>
            </div>
          </div>
          <div className="rs-hero-art" aria-label="Africa and youth diplomacy">
            <div className="rs-hero-birds" aria-hidden="true"><span /><span /><span /></div>
            <img src="/ydaa-globe-art.jpg" alt="Illustration of the globe with Africa at its center" />
            <div className="rs-hero-landscape" aria-hidden="true" />
          </div>
        </section>

        <section className="rs-home-updates" aria-label="Upcoming activities">
          {upcomingEvents.map((event, index) => {
            const date = eventDateParts(event.posted_date)
            return (
              <article className="rs-update-card" key={event.event_id}>
                {index === 0 && <strong className="rs-update-status">Closing<br />soon</strong>}
                <time>
                  {date.day}
                  <small>{date.month}</small>
                </time>
                <div>
                  <h2>{event.title}</h2>
                  <p>{event.location || 'Location to be announced'}</p>
                </div>
              </article>
            )
          })}
        </section>
      </main>
    </div>
  )
}
