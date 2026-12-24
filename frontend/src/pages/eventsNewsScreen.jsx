import { EventsDirectory, PublicFooter, PublicHeader } from './ReferenceScreens'

export function EventsNewsScreen() {
  return (
    <div className="rs-site rs-programmes-site rs-events-site">
      <PublicHeader activePath="/events" />
      <main className="rs-section rs-programmes-page rs-events-page">
        <EventsDirectory />
      </main>
      <PublicFooter />
    </div>
  )
}