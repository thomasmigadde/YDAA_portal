import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/api'

const EMPTY_CATEGORY = {
  category_name: '',
  description: '',
  fee: '',
  requires_chapter: true,
  requires_student_proof: false,
}

const EMPTY_MEMBERSHIP = {
  user_id: '',
  category_id: '',
  start_date: '',
  end_date: '',
  status: 'active',
  payment_status: 'unpaid',
}

export default function MembershipsAdmin() {
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [users, setUsers] = useState([])
  const [memberships, setMemberships] = useState([])
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY)
  const [editingCategoryId, setEditingCategoryId] = useState(null)
  const [membershipForm, setMembershipForm] = useState(EMPTY_MEMBERSHIP)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function loadData() {
    setLoading(true)

    try {
      const [categoryItems, membershipData] = await Promise.all([
        api.get('/api/admin/membership-categories/'),
        api.get('/api/admin/memberships/'),
      ])

      setCategories(categoryItems)
      setUsers(membershipData.users)
      setMemberships(membershipData.memberships)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData().catch((requestError) => {
      setError(requestError.message)
    })
  }, [])

  function updateCategoryField(event) {
    const { name, value } = event.target
    setCategoryForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function updateMembershipField(event) {
    const { name, value } = event.target
    setMembershipForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function editCategory(category) {
    setEditingCategoryId(category.category_id)
    setCategoryForm({
      category_name: category.category_name,
      description: category.description,
      fee: String(category.fee),
      requires_chapter: category.requires_chapter,
      requires_student_proof: category.requires_student_proof,
    })
    setError('')
    setMessage('')
  }

  function cancelCategoryEdit() {
    setEditingCategoryId(null)
    setCategoryForm(EMPTY_CATEGORY)
    setError('')
    setMessage('')
  }

  async function saveCategory(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      if (editingCategoryId === null) {
        await api.post('/api/admin/membership-categories/', categoryForm)
      } else {
        await api.patch(
          `/api/admin/membership-categories/${editingCategoryId}/`,
          categoryForm,
        )
      }

      const wasEditing = editingCategoryId !== null
      setEditingCategoryId(null)
      setCategoryForm(EMPTY_CATEGORY)
      await loadData()
      setMessage(`Membership option ${wasEditing ? 'updated' : 'added'}.`)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function createMembership(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      await api.post('/api/admin/memberships/', {
        ...membershipForm,
        user_id: Number(membershipForm.user_id),
        category_id: Number(membershipForm.category_id),
      })
      setMembershipForm(EMPTY_MEMBERSHIP)
      await loadData()
      setMessage('Member record created.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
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
            <Link to="/admin/news">News</Link>
            <Link className="active" to="/admin/memberships">
              Memberships
            </Link>
          </nav>
        </aside>

        <main className="rs-admin-main">
          <div className="rs-section-heading">
            <h1>Manage memberships</h1>
            <Link to="/admin">Back to dashboard</Link>
          </div>

          {error && <p role="alert">{error}</p>}
          {message && <p role="status">{message}</p>}
          {loading && <p role="status">Loading membership data...</p>}

          <section className="rs-card rs-content-manager">
            <h2>{editingCategoryId === null ? 'Add a membership option' : 'Edit membership option'}</h2>

            <form className="rs-content-form" onSubmit={saveCategory}>
              <label>
                Option name
                <input
                  name="category_name"
                  value={categoryForm.category_name}
                  onChange={updateCategoryField}
                  maxLength={100}
                  required
                />
              </label>

              <label>
  <input
    type="checkbox"
    name="requires_chapter"
    checked={categoryForm.requires_chapter}
    onChange={(event) => setCategoryForm((current) => ({
      ...current,
      requires_chapter: event.target.checked,
    }))}
  />
  Applicants must choose a chapter
</label>

        <label>
        <input
            type="checkbox"
            name="requires_student_proof"
            checked={categoryForm.requires_student_proof}
            onChange={(event) => setCategoryForm((current) => ({
            ...current,
            requires_student_proof: event.target.checked,
            }))}
        />
        Require student proof
        </label>

              <label>
                Description
                <textarea
                  name="description"
                  value={categoryForm.description}
                  onChange={updateCategoryField}
                  required
                />
              </label>

              <label>
                Annual fee (UGX)
                <input
                  name="fee"
                  type="number"
                  min="0"
                  step="0.01"
                  value={categoryForm.fee}
                  onChange={updateCategoryField}
                  required
                />
              </label>

              <button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingCategoryId === null
                    ? 'Add membership option'
                    : 'Save membership option'}
              </button>
              {editingCategoryId !== null && (
                <button type="button" onClick={cancelCategoryEdit} disabled={saving}>
                  Cancel edit
                </button>
              )}
            </form>

            <div className="rs-content-list">
              {categories.map((category) => (
                <article
                  className="rs-content-row"
                  key={category.category_id}
                >
                  <div>
                    <strong>{category.category_name}</strong>
                    <small>
                      UGX {Number(category.fee).toLocaleString('en-UG')}
                    </small>
                    <p>{category.description}</p>
                  </div>
                  <div className="rs-content-actions">
                    <button
                      type="button"
                      onClick={() => editCategory(category)}
                    >
                      Edit
                    </button>
                  </div>
                </article>
              ))}

              {!loading && categories.length === 0 && (
                <p>No membership options have been added.</p>
              )}
            </div>
          </section>

          <section className="rs-card rs-content-manager">
            <h2>Add membership to a member</h2>

            <form className="rs-content-form" onSubmit={createMembership}>
              <label>
                Member
                <select
                  name="user_id"
                  value={membershipForm.user_id}
                  onChange={updateMembershipField}
                  required
                >
                  <option value="">Select a member</option>
                  {users.map((user) => {
                    const name = (
                      `${user.first_name} ${user.last_name}`.trim()
                      || user.username
                    )

                    return (
                      <option key={user.id} value={user.id}>
                        {name} — {user.email}
                      </option>
                    )
                  })}
                </select>
              </label>

              <label>
                Membership option
                <select
                  name="category_id"
                  value={membershipForm.category_id}
                  onChange={updateMembershipField}
                  required
                >
                  <option value="">Select an option</option>
                  {categories.map((category) => (
                    <option
                      key={category.category_id}
                      value={category.category_id}
                    >
                      {category.category_name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Start date
                <input
                  name="start_date"
                  type="date"
                  value={membershipForm.start_date}
                  onChange={updateMembershipField}
                  required
                />
              </label>

              <label>
                End date
                <input
                  name="end_date"
                  type="date"
                  value={membershipForm.end_date}
                  onChange={updateMembershipField}
                  required
                />
              </label>

              <label>
                Membership status
                <select
                  name="status"
                  value={membershipForm.status}
                  onChange={updateMembershipField}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </label>

              <label>
                Payment status
                <select
                  name="payment_status"
                  value={membershipForm.payment_status}
                  onChange={updateMembershipField}
                >
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                </select>
              </label>

              <button
                type="submit"
                disabled={saving || categories.length === 0 || users.length === 0}
              >
                {saving ? 'Saving...' : 'Add membership to member'}
              </button>
            </form>

            <div className="rs-content-list">
              {memberships.map((membership) => (
                <article
                  className="rs-content-row"
                  key={membership.membership_id}
                >
                  <div>
                    <strong>{membership.member_name}</strong>
                    <small>{membership.member_email}</small>
                    <small>
                      {membership.category_name} · {membership.start_date}
                      {' to '}{membership.end_date}
                    </small>
                    <small>
                      {membership.status} · Payment: {membership.payment_status}
                    </small>
                  </div>
                </article>
              ))}

              {!loading && memberships.length === 0 && (
                <p>No individual memberships have been created.</p>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}