import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/api'
import '../CSS/messages.css'

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    api.get('/api/notifications/')
      .then((data) => {
        if (!active) return
        setNotifications(data.results)
        setUnreadCount(data.unread_count)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  async function markNotificationRead(notification) {
    if (notification.read_at) return

    try {
      const updated = await api.post(
        `/api/notifications/${notification.id}/read/`,
        {},
      )
      setNotifications((current) => current.map((item) => (
        item.id === updated.id ? updated : item
      )))
      setUnreadCount((count) => Math.max(0, count - 1))
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main className="messages-page">
      <header className="messages-header">
        <div>
          <p className="messages-eyebrow">YDAA MEMBER PORTAL</p>
          <h1>Notifications</h1>
        </div>
        <div className="messages-header-actions">
          <span className="messages-unread-count" aria-live="polite">
            {unreadCount} unread
          </span>
          <Link to="/portal">Back to portal</Link>
        </div>
      </header>

      {error && (
        <p className="messages-error" role="alert">
          {error}
          {(error.includes('credentials') || error.includes('Authentication')) && (
            <> <Link to="/login">Sign in</Link></>
          )}
        </p>
      )}

      <section className="notifications-panel" aria-label="Your notifications">
        {loading ? (
          <p role="status">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <p className="messages-muted">You have no notifications yet.</p>
        ) : (
          <div className="notifications-list">
            {notifications.map((notification) => (
              <Link
                className={`messages-notification ${notification.read_at ? '' : 'unread'}`}
                key={notification.id}
                to={notification.link || '/messages'}
                onClick={() => markNotificationRead(notification)}
              >
                <strong>{notification.title}</strong>
                <span>{notification.body}</span>
                <time dateTime={notification.created_at}>
                  {new Date(notification.created_at).toLocaleString()}
                </time>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
