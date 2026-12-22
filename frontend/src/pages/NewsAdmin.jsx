import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/api'

const EMPTY_FORM = {
  title: '',
  content: '',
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
    setForm(EMPTY_FORM)
  }

  function editNews(item) {
    setEditingId(item.news_id)
    setForm({
      title: item.title,
      content: item.content,
    })
    setMessage('')
    setError('')
  }

  async function submitNews(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      if (editingId) {
        await api.patch(
          `/api/admin/news/${editingId}/`,
          form,
        )
        setMessage('News post updated successfully.')
      } else {
        await api.post('/api/admin/news/', form)
        setMessage('News post published successfully.')
      }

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

  return (
    <div className="rs-admin">
      <header className="rs-admin-header">
        <Link className="rs-brand" to="/admin">
          <span className="rs-logo">YDAA</span>
          <strong>Admin console</strong>
        </Link>

        <div className="rs-header-actions">
          <button
            className="rs-sign-out"
            type="button"
            onClick={signOut}
          >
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
            <h1>{editingId ? 'Edit news post' : 'Publish news'}</h1>
            <Link to="/admin">Back to dashboard</Link>
          </div>

          {error && <p role="alert">{error}</p>}
          {message && <p role="status">{message}</p>}

          <section className="rs-card rs-content-manager">
            <form
              className="rs-content-form"
              onSubmit={submitNews}
            >
              <label>
                News headline
                <input
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  maxLength={100}
                  required
                  placeholder="Enter a clear news headline"
                />
              </label>

              <label>
                News content
                <textarea
                  name="content"
                  value={form.content}
                  onChange={updateField}
                  required
                  placeholder="Enter the complete news article"
                />
              </label>

              <button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update news'
                    : 'Publish news'}
              </button>

              {editingId && (
                <button type="button" onClick={resetForm}>
                  Cancel editing
                </button>
              )}
            </form>
          </section>

          <section className="rs-card">
            <h2>Published news</h2>

            {loading && <p role="status">Loading news...</p>}

            {!loading && newsItems.length === 0 && (
              <p>No news posts have been published yet.</p>
            )}

            <div className="rs-content-list">
              {newsItems.map((item) => (
                <article
                  className="rs-content-row"
                  key={item.news_id}
                >
                  <div>
                    <strong>{item.title}</strong>
                    <small>
                      Published {item.publication_date}
                    </small>
                    <p>{item.content}</p>
                  </div>

                  <div className="rs-content-actions">
                    <button
                      type="button"
                      onClick={() => editNews(item)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteNews(item)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}