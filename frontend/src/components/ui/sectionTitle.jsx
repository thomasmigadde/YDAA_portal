export default function SectionTitle({ eyebrow, title, action, href = '#opportunities' }) {
  return (
    <div className="section-title">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
      </div>
      {action && <a className="text-link" href={href}>{action} <span aria-hidden="true">→</span></a>}
    </div>
  )
}