export default function ApplicationRow({ name, status }) {
  return (
    <div className="application-row">
      <span>{name}</span>
      <span className={`application-status status-${status.toLowerCase()}`}>{status}</span>
    </div>
  )
}