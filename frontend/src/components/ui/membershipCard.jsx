export default function MembershipCard({ title, price, copy, label }) {
  return (
    <article className="membership-card">
      <h3>{title}</h3>
      <strong>{price}</strong>
      <p>{copy}</p>
      <a className="button button-primary" href="/portal">{label}</a>
    </article>
  )
}