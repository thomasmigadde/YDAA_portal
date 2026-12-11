export default function MetricCard({ title, value, detail }) {
  return (
    <article className="metric-card">
      <h2>{title}</h2>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  )
}