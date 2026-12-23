import { EventsAndNews, PublicFooter, PublicHeader } from './ReferenceScreens'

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