import Brand from '../ui/brand'

export default function PortalHeader() {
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