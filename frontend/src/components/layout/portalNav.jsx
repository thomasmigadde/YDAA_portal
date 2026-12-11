export default function PortalNav({ activeView, onNavigate }) {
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
        {links.map(([label, href]) => (
          <a
            href={href}
            key={label}
            className={activeView === label ? 'active' : ''}
            onClick={(event) => {
              event.preventDefault()
              onNavigate?.(label)
              window.history.replaceState(null, '', href)
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </aside>
  )
}