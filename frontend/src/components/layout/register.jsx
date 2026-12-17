import { useState } from 'react'
import { api } from '../../api/api'

export default function Register() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    address: '',
    password: '',
    password_confirm: '',
  })

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  function updateField(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      await api.post('/api/signup/', form)
      setSuccess('Signup successful.')
      setForm({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        phone_number: '',
        address: '',
        password: '',
        password_confirm: '',
      })
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="signup-page-container">
      <form onSubmit={handleSubmit}>
        <input
          name="username"
          placeholder="Username"
          value={form.username}
          onChange={updateField}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={updateField}
          required
        />

        <input
          name="first_name"
          placeholder="First name"
          value={form.first_name}
          onChange={updateField}
          required
        />

        <input
          name="last_name"
          placeholder="Last name"
          value={form.last_name}
          onChange={updateField}
          required
        />

        <input
          name="phone_number"
          placeholder="Phone number"
          value={form.phone_number}
          onChange={updateField}
          required
        />

        <input
          name="address"
          placeholder="Address"
          value={form.address}
          onChange={updateField}
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={updateField}
          required
        />

        <input
          name="password_confirm"
          type="password"
          placeholder="Confirm password"
          value={form.password_confirm}
          onChange={updateField}
          required
        />

        {error && <p role="alert">{error}</p>}
        {success && <p role="status">{success}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Join YDAA'}
        </button>
      </form>
    </main>
  )
}