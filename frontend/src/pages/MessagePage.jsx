import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaMessage, FaPaperPlane } from 'react-icons/fa6'
import { api } from '../api/api'
import '../CSS/messages.css'

export default function MessagePage() {
  const [recommendations, setRecommendations] = useState([])
const [recommendationsLoading, setRecommendationsLoading] = useState(false)
  const [accountId, setAccountId] = useState(null)
  const [query, setQuery] = useState('')
  const [members, setMembers] = useState([])
  const [conversations, setConversations] = useState([])
  const [selectedMember, setSelectedMember] = useState(null)
  const [messages, setMessages] = useState([])
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  const refreshInbox = useCallback(async () => {
    const [conversationData, notificationData] = await Promise.all([
      api.get('/api/conversations/'),
      api.get('/api/notifications/'),
    ])
    setConversations(conversationData)
    setNotifications(notificationData.results)
    setUnreadCount(notificationData.unread_count)
  }, [])

  useEffect(() => {
    let active = true
    let intervalId

    async function loadInitialInbox() {
      try {
        const [account, conversationData, notificationData] = await Promise.all([
          api.get('/api/me/'),
          api.get('/api/conversations/'),
          api.get('/api/notifications/'),
        ])
        if (!active) return

        setAccountId(account.user.id)
        setConversations(conversationData)
        setNotifications(notificationData.results)
        setUnreadCount(notificationData.unread_count)
        intervalId = window.setInterval(() => {
          refreshInbox().catch((requestError) => {
            if (active) setError(requestError.message)
          })
        }, 5000)
      } catch (requestError) {
        if (active) setError(requestError.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadInitialInbox()

    return () => {
      active = false
      if (intervalId) window.clearInterval(intervalId)
    }
  }, [refreshInbox])

  useEffect(() => {
    const term = query.trim()
    if (term.length < 2) return undefined

    let active = true
    const timeoutId = window.setTimeout(() => {
      api.get(`/api/members/?q=${encodeURIComponent(term)}`)
        .then((results) => {
          if (active) setMembers(results)
        })
        .catch((requestError) => {
          if (active) setError(requestError.message)
        })
    }, 250)

    return () => {
      active = false
      window.clearTimeout(timeoutId)
    }
  }, [query])

  useEffect(() => {
    if (!selectedMember) return undefined

    let active = true
    const loadMessages = () => {
      api.get(`/api/messages/?with=${selectedMember.id}`)
        .then((results) => {
          if (active) {
            setMessages(results)
            return refreshInbox()
          }
          return undefined
        })
        .catch((requestError) => {
          if (active) setError(requestError.message)
        })
    }

    loadMessages()
    const intervalId = window.setInterval(loadMessages, 5000)

    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [selectedMember, refreshInbox])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function sendMessage(event) {
    event.preventDefault()
    if (!selectedMember || !draft.trim() || sending) return

    setSending(true)
    setError('')
    try {
      const result = await api.post('/api/messages/', {
        recipient_id: selectedMember.id,
        body: draft.trim(),
      })
      setMessages((current) => [...current, result.message])
      setDraft('')
      await refreshInbox()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSending(false)
    }
  }

  async function loadRecommendations() {
  setRecommendationsLoading(true)
  setError('')

  try {
    const results = await api.get('/api/recommendations/')
    setRecommendations(results)
  } catch (requestError) {
    setError(requestError.message)
  } finally {
    setRecommendationsLoading(false)
  }
}

  async function markNotificationRead(notificationId) {
    try {
      await api.post(`/api/notifications/${notificationId}/read/`, {})
      await refreshInbox()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function openMember(member) {
    setSelectedMember(member)
    setMessages([])
    setQuery('')
    setMembers([])
    setError('')
  }

  return (
    <main className="messages-page messages-page-chat">
      <header className="messages-header">
        <div>
          <p className="messages-eyebrow">YDAA MEMBER PORTAL</p>
          <h1>Messages</h1>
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

      <div className="messages-layout">
        <aside className="messages-sidebar">
          <label className="messages-search-label" htmlFor="member-search">
            Find a member
          </label>
          <input
            id="member-search"
            className="messages-search"
            type="search"
            minLength={2}
            placeholder="Search by name or username"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <section className="messages-list" aria-label="Suggested connections">
  <h2>Suggested connections</h2>

  <button
    type="button"
    onClick={loadRecommendations}
    disabled={recommendationsLoading}
  >
    {recommendationsLoading ? 'Finding matches...' : 'Find people to connect with'}
  </button>

  {recommendations.map((member) => (
    <article className="messages-person" key={member.id}>
      <div className="messages-person-copy">
        <strong>{member.name}</strong>
        <small>{member.account_type}</small>
        <p>{member.reason}</p>
      </div>
      <button type="button" onClick={() => openMember(member)}>
        Message
      </button>
    </article>
  ))}
</section>

          {members.length > 0 && (
            <section className="messages-list" aria-label="Search results">
              <h2>Members</h2>
              {members.map((member) => (
                <button
                  className="messages-person"
                  key={member.id}
                  type="button"
                  onClick={() => openMember(member)}
                >
                  <span className="messages-avatar">{member.name.slice(0, 1).toUpperCase()}</span>
                  <span>{member.name}</span>
                </button>
              ))}
            </section>
          )}

          <section className="messages-list" aria-label="Recent conversations">
            <h2>Recent conversations</h2>
            {conversations.length === 0 && (
              <p className="messages-muted">Search for a member to start a conversation.</p>
            )}
            {conversations.map((conversation) => (
              <button
                className={`messages-person ${selectedMember?.id === conversation.member.id ? 'selected' : ''}`}
                key={conversation.member.id}
                type="button"
                onClick={() => openMember(conversation.member)}
              >
                <span className="messages-avatar">
                  {conversation.member.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="messages-person-copy">
                  <strong>{conversation.member.name}</strong>
                  <small>{conversation.last_message}</small>
                </span>
                {conversation.unread_count > 0 && (
                  <span className="messages-badge">{conversation.unread_count}</span>
                )}
              </button>
            ))}
          </section>

          <section className="messages-list" aria-label="Notifications">
            <h2>Notifications</h2>
            {notifications.length === 0 && (
              <p className="messages-muted">No notifications yet.</p>
            )}
            {notifications.slice(0, 8).map((notification) => (
              <button
                className={`messages-notification ${notification.read_at ? '' : 'unread'}`}
                key={notification.id}
                type="button"
                onClick={() => markNotificationRead(notification.id)}
              >
                <strong>{notification.title}</strong>
                <span>{notification.body}</span>
              </button>
            ))}
          </section>
        </aside>

        <section className="messages-chat" aria-label="Message conversation">
          {selectedMember ? (
            <>
              <header className="messages-chat-header">
                <span className="messages-avatar">
                  {selectedMember.name.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <h2>{selectedMember.name}</h2>
                  <p>{selectedMember.account_type || 'YDAA member'}</p>
                </div>
              </header>
              <div className="messages-thread" aria-live="polite">
                {loading && <p role="status">Loading your inbox...</p>}
                {!loading && messages.length === 0 && (
                  <p className="messages-muted">No messages yet. Send a greeting to start.</p>
                )}
                {messages.map((message) => (
                  <article
                    className={`messages-bubble ${message.sender_id === accountId ? 'sent' : 'received'}`}
                    key={message.id}
                  >
                    <p>{message.body}</p>
                    <time dateTime={message.sent_at}>
                      {new Date(message.sent_at).toLocaleString()}
                    </time>
                  </article>
                ))}
                <div ref={bottomRef} />
              </div>
              <form className="messages-compose" onSubmit={sendMessage}>
                <textarea
                  aria-label="Write a message"
                  maxLength={5000}
                  placeholder="Write a message..."
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  required
                />
                <button
                  type="submit"
                  aria-label={sending ? 'Sending message' : 'Send message'}
                  disabled={sending || !draft.trim()}
                >
                  <FaPaperPlane aria-hidden="true" />
                </button>
              </form>
            </>
          ) : (
            <div className="messages-empty">
              <FaMessage aria-hidden="true" />
              <h2>Your messages</h2>
              <p>Choose a recent conversation or search for a YDAA member.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
