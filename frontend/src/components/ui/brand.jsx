export default function Brand({ inverse = false }) {
  return (
    <a className={`brand${inverse ? ' brand-inverse' : ''}`} href="/" aria-label="YDAA home">
      <img className="brand-logo-image" src="/ydaa-logo.jpeg" alt="" />
      <span className="brand-copy">
        <strong>Youth Diplomacy</strong>
        <small>Academy of Africa</small>
      </span>
    </a>
  )
}