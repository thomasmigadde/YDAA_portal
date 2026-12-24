import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/api'

const EMPTY_FORM = {
  title: '',
  content: '',
  status: 'published',
}

export default function NewsAdmin() {
  const navigate = useNavigate()

  const [newsItems, setNewsItems] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  async function loadNews() {
    setLoading(true)
    setError('')

    try {
      const items = await api.get('/api/admin/news/')
      setNewsItems(items)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNews()
  }, [])

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function resetForm() {
    setEditingId(null)
    setForm({ ...EMPTY_FORM })
  }

  function editNews(item) {
    setEditingId(item.news_id)
    setForm({
      title: item.title,
      content: item.content,
      status: item.status,
    })
    setMessage('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function submitNews(event) {
    event.preventDefault()
    const status = event.nativeEvent.submitter?.value || form.status
    setSaving(true)
    setError('')
    setMessage('')

    try {
      const payload = { ...form, status }

      if (editingId) {
        await api.patch(`/api/admin/news/${editingId}/`, payload)
      } else {
        await api.post('/api/admin/news/', payload)
      }

      setMessage(status === 'draft' ? 'Draft saved.' : 'Story published.')
      resetForm()
      await loadNews()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteNews(item) {
    if (!window.confirm(`Delete "${item.title}"?`)) return

    setError('')
    setMessage('')

    try {
      await api.delete(`/api/admin/news/${item.news_id}/`)
      setMessage('News post deleted successfully.')

      if (editingId === item.news_id) resetForm()

      await loadNews()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function signOut() {
    try {
      await api.post('/api/logout/', {})
      navigate('/login', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const filteredNews = newsItems.filter((item) => {
    const query = searchTerm.trim().toLowerCase()
    return !query || `${item.title} ${item.content}`.toLowerCase().includes(query)
  })

  return (
    <div className="rs-admin rs-admin-reference rs-news-admin">
      <header className="rs-admin-header">
        <Link className="rs-brand" to="/admin">
          <img
            className="rs-logo-image"
            src="/ydaa-logo-full.jpeg"
            alt="Youth Diplomacy Academy of Africa"
          />
          <strong>Admin console</strong>
        </Link>

        <div className="rs-header-actions">
          <label className="rs-news-search">
            <span aria-hidden="true">⌕</span>
            <input
              aria-label="Search stories"
              placeholder="Search stories"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </label>
          <span className="rs-user-circle" aria-hidden="true">A</span>
          <span className="rs-admin-user-name">Administrator</span>
          <button className="rs-sign-out" type="button" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>

      <div className="rs-admin-layout">
        <aside className="rs-sidebar">
          <nav aria-label="Admin navigation">
            <Link to="/admin">Overview</Link>
            <Link className="active" to="/admin/news">News</Link>
          </nav>
        </aside>

        <main className="rs-admin-main">
          <div className="rs-section-heading">
            <h1>News</h1>
          </div>

          {error && <p className="rs-news-message rs-news-error" role="alert">{error}</p>}
          {message && <p className="rs-news-message" role="status">{message}</p>}

          <div className="rs-news-editor-grid">
            <form className="rs-card rs-news-editor" onSubmit={submitNews}>
              <h2>{editingId ? 'Edit story' : 'Write a story'}</h2>

              <label>
                Headline
                <input
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  maxLength={100}
                  required
                  placeholder="A clear, short headline"
                />
              </label>

              <label>
                Story
                <textarea
                  name="content"
                  value={form.content}
                  onChange={updateField}
                  required
                  placeholder="Write the full story here"
                />
              </label>

              <div className="rs-news-form-actions">
                <button name="status" value="published" type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Publish story'}
                </button>
                <button name="status" value="draft" type="submit" disabled={saving}>
                  Save as draft
                </button>
                {editingId && (
                  <button type="button" onClick={resetForm}>
                    Cancel edit
                  </button>
                )}
              </div>
            </form>

            <aside className="rs-card rs-news-preview">
              <div className="rs-news-preview-art" aria-hidden="true" />
              <div className="rs-news-preview-copy">
                <small>How members will see it</small>
                <h2>{form.title || 'Your headline appears here'}</h2>
                <p>
                  {form.content || 'Start writing, and this preview changes as you type.'}
                </p>
              </div>
            </aside>
          </div>

          <section className="rs-card rs-news-stories">
            <h2>Stories</h2>

            {loading && <p role="status">Loading stories...</p>}
            {!loading && filteredNews.length === 0 && (
              <p>{searchTerm ? 'No matching stories found.' : 'No stories have been created yet.'}</p>
            )}

            {filteredNews.map((item) => {
              const date = item.publication_date
                ? new Date(`${item.publication_date}T00:00:00`)
                : null
              const dateLabel = date && !Number.isNaN(date.getTime())
                ? new Intl.DateTimeFormat('en', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  }).format(date)
                : '—'

              return (
                <article className="rs-news-story-row" key={item.news_id}>
                  <div className="rs-news-story-copy">
                    <strong>{item.title}</strong>
                    <small>{dateLabel}</small>
                  </div>
                  <span className={`rs-news-status rs-news-status-${item.status}`}>
                    {item.status === 'draft' ? 'Draft' : 'Published'}
                  </span>
                  <div className="rs-content-actions">
                    <button type="button" onClick={() => editNews(item)}>Edit</button>
                    <button type="button" onClick={() => deleteNews(item)}>Delete</button>
                  </div>
                </article>
              )
            })}
          </section>
        </main>
      </div>
    </div>
  )
}