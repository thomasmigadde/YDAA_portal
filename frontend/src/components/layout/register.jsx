import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../../api/api'

export default function Register({ mode = 'register' }) {
  const isLogin = mode === 'login'
  const [showPassword, setShowPassword]  = useState(false)
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    address: '',
    password: '',
    password_confirm: '',
    account_type: 'individual',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function updateField(event) {
    const value = event.target.name === 'phone_number'
      ? event.target.value.replace(/\D/g, '').slice(0, 9)
      : event.target.value

    setForm({
      ...form,
      [event.target.name]: value,
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isLogin) {
        const account = await api.post('/api/login/', {
          username: form.username,
          password: form.password,
        })
        const destination = account.is_admin
          ? '/admin'
          : (location.state?.from || '/portal')
        navigate(destination)
      } else {
        await api.post('/api/signup/', {
          ...form,
          phone_number: `+256${form.phone_number}`,
        })
        navigate(location.state?.from || '/portal', { replace: true })
      }
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="signup-page-container">
      <form onSubmit={handleSubmit} aria-labelledby="auth-heading">
        <h1 id="auth-heading">{isLogin ? 'Sign in to YDAA' : 'Create your YDAA account'}</h1>
        <input
          name="username"
          placeholder="Username"
          autoComplete="username"
          value={form.username}
          onChange={updateField}
          required
        />

        {!isLogin && (
          <>
            <input
              name="email"
              type="email"
              placeholder="Email"
              autoComplete="email"
              value={form.email}
              onChange={updateField}
              required
            />
            <input
              name="first_name"
              placeholder="First name"
              autoComplete="given-name"
              value={form.first_name}
              onChange={updateField}
              required
            />
            <input
              name="last_name"
              placeholder="Last name"
              autoComplete="family-name"
              value={form.last_name}
              onChange={updateField}
              required
            />
            <label className="signup-phone-field" htmlFor="phone_number">
              Phone number
              <div className="signup-phone-input">
                <select aria-label="Country calling code" defaultValue="+256">
                  <option value="+256">Uganda (+256)</option>
                </select>
                <input
                  id="phone_number"
                  name="phone_number"
                  type="tel"
                  placeholder="7XXXXXXXX"
                  autoComplete="tel-national"
                  inputMode="numeric"
                  pattern="7[0-9]{8}"
                  title="Enter 9 digits starting with 7."
                  maxLength={9}
                  value={form.phone_number}
                  onChange={updateField}
                  required
                />
              </div>
            </label>

            <label>
              Account category

              <select
              name ="account_type"
              value = {form.account_type}
              onChange={updateField}
              required
              >
                <option value = "individual" >Individual</option>
                <option value = "partner" >Partner</option>
                </select>
            </label>
            <input
              name="address"
              placeholder="Address"
              autoComplete="street-address"
              value={form.address}
              onChange={updateField}
              required
            />
          </>
        )}
       <div className = "signup-password-field">
        <input
          name="password"
          type={showPassword?'text' :"Password"}
          placeholder='Password'
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          value={form.password}
          onChange={updateField}
          required
        />
        <button
        type = 'button'
        onClick = {() => setShowPassword((visible) => !visible)}
        arial-label = {showPassword ? 'Hide password': 'Show password'}
        arial-pressed = {showPassword} >
          {showPassword?'Hide':'Show'}
        </button>
        </div>

        {!isLogin && (
         <div className="signup-password-field">
          <input
            name="password_confirm"
            type={showPasswordConfirm ? 'text' : 'password'}
            placeholder="Confirm password"
            autoComplete="new-password"
            value={form.password_confirm}
            onChange={updateField}
            required
          />
          <button
            type="button"
            onClick={() => setShowPasswordConfirm((visible) => !visible)}
            arial-label={showPasswordConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
            arial-pressed={showPasswordConfirm}
          >
            {showPasswordConfirm ? 'Hide' : 'Show'}
          </button>
        </div>
        )}

        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading
            ? isLogin ? 'Signing in...' : 'Creating account...'
            : isLogin ? 'Sign in' : 'Join YDAA'}
        </button>
        <p>
          {isLogin ? 'New to YDAA? ' : 'Already have an account? '}
          <Link to={isLogin ? '/register' : '/login'} state={location.state}>
            {isLogin ? 'Create an account' : 'Sign in'}
          </Link>
        </p>
      </form>
    </main>
  )
}