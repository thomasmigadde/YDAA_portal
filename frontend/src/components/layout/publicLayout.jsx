import Brand from '../ui/brand'

export default function PublicHeader() {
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