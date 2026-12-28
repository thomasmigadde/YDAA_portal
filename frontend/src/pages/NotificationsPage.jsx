import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FaArrowRight,
  FaBell,
  FaBookOpen,
  FaCalendarDays,
  FaFileLines,
  FaMessage,
} from 'react-icons/fa6'
import { api } from '../api/api'
import '../CSS/messages.css'

function notificationIcon(notification) {
  const text = `${notification.title} ${notification.body}`.toLowerCase()

  if (/event|ticket|workshop|meeting/.test(text)) return FaCalendarDays
  if (/application|review|submitted/.test(text)) return FaFileLines
  if (/message|wrote/.test(text)) return FaMessage
  if (/programme|course|training/.test(text)) return FaBookOpen
  return FaBell
}

function notificationDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const now = new Date()
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }
  return date.toLocaleDateString([], { day: 'numeric', month: 'short' })
}

function isToday(value) {
  const date = new Date(value)
  return !Number.isNaN(date.getTime()) && date.toDateString() === new Date().toDateString()
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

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

  async function markAllAsRead() {
    const unreadNotifications = notifications.filter((notification) => !notification.read_at)

    for (const notification of unreadNotifications) {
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
        return
      }
    }
  }

  const visibleNotifications = filter === 'unread'
    ? notifications.filter((notification) => !notification.read_at)
    : notifications
  const notificationGroups = [
    {
      title: 'Today',
      items: visibleNotifications.filter((notification) => isToday(notification.created_at)),
    },
    {
      title: 'Earlier',
      items: visibleNotifications.filter((notification) => !isToday(notification.created_at)),
    },
  ].filter((group) => group.items.length > 0)

  return (
    <main className="messages-page messages-page-notifications">
      <header className="messages-header">
        <div className="notifications-title">
          <p className="messages-eyebrow">YDAA MEMBER PORTAL</p>
          <div className="notifications-title-row">
            <h1>Notifications</h1>
            <span className="notifications-new-count" aria-live="polite">
              {unreadCount} new
            </span>
          </div>
        </div>
        <div className="notifications-header-actions">
          <div className="notifications-filter" role="group" aria-label="Filter notifications">
            <button
              type="button"
              className={filter === 'all' ? 'active' : ''}
              aria-pressed={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              type="button"
              className={filter === 'unread' ? 'active' : ''}
              aria-pressed={filter === 'unread'}
              onClick={() => setFilter('unread')}
            >
              Unread
            </button>
          </div>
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

      <div className="notifications-layout">
        <section className="notifications-panel" aria-label="Your notifications">
          {loading ? (
            <p role="status">Loading notifications...</p>
          ) : notifications.length === 0 ? (
            <div className="notifications-empty">
              <span className="notifications-empty-icon" aria-hidden="true">
                <FaBell />
              </span>
              <h2>You’re all caught up</h2>
              <p className="messages-muted">New updates will appear here.</p>
            </div>
          ) : visibleNotifications.length === 0 ? (
            <div className="notifications-empty">
              <h2>No unread notifications</h2>
              <p className="messages-muted">You’ve read all your updates.</p>
            </div>
          ) : (
            <>
              {notificationGroups.map((group, groupIndex) => (
                <section className="notification-group" key={group.title}>
                  <div className="notification-group-heading">
                    <h2>{group.title}</h2>
                    {groupIndex === 0 && unreadCount > 0 && (
                      <button type="button" onClick={markAllAsRead}>
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="notifications-list">
                    {group.items.map((notification) => {
                      const Icon = notificationIcon(notification)
                      return (
                        <Link
                          className={`messages-notification ${notification.read_at ? '' : 'unread'}`}
                          key={notification.id}
                          to={notification.link || '/messages'}
                          onClick={() => markNotificationRead(notification)}
                        >
                          <span className="notification-icon" aria-hidden="true">
                            <Icon />
                          </span>
                          <span className="notification-copy">
                            <strong>{notification.title}</strong>
                            <span>{notification.body}</span>
                            <time dateTime={notification.created_at}>
                              {notificationDate(notification.created_at)}
                            </time>
                          </span>
                          <span className="notification-action">
                            {notification.link ? 'View' : 'Open messages'}
                            <FaArrowRight aria-hidden="true" />
                          </span>
                        </Link>
                      )
                    })}
                  </div>
                </section>
              ))}
            </>
          )}
        </section>

        <aside className="notifications-side-panel">
          <p className="messages-eyebrow">YOUR UPDATES</p>
          <h2>Stay in the loop</h2>
          <p>
            Membership, event, programme, and message updates will appear here.
            Open an update to follow its link.
          </p>
          <div className="notifications-side-count">
            <span>Unread notifications</span>
            <strong>{unreadCount}</strong>
          </div>
          <Link to="/messages" className="notifications-messages-link">
            Go to messages <FaArrowRight aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </main>
  )
}
