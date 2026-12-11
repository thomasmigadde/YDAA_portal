export default function Brand({ inverse = false }) {
  return (
    <a className={`brand${inverse ? ' brand-inverse' : ''}`} href="/" aria-label="YDAA home">
      <span className="brand-mark">YDAA</span>
      <span className="brand-copy">Youth Diplomacy<br />Academy of Africa</span>
    </a>
  )
}