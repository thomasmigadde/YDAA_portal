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
    <main
      className={`signup-page-container auth-page-container${isLogin ? ' login-page-container' : ' register-page-container'}`}
    >
      <form
        className={isLogin ? 'login-auth-card' : 'register-auth-card'}
        onSubmit={handleSubmit}
        aria-labelledby="auth-heading"
      >
        <img
          className={`login-brand-image${isLogin ? '' : ' register-brand-image'}`}
          src="/ydaa-logo-full.jpeg"
          alt="Youth Diplomacy Academy of Africa"
        />
        <h1 id="auth-heading">
          {isLogin ? 'Welcome back' : 'Create your account'}
        </h1>
        {!isLogin && <p className="register-intro">You choose your membership after this.</p>}
        {isLogin ? (
          <>
            <label htmlFor="auth-username">Username</label>
            <input
              id="auth-username"
              name="username"
              placeholder="Username"
              autoComplete="username"
              value={form.username}
              onChange={updateField}
              required
            />
          </>
        ) : (
          <>
            <label htmlFor="auth-username">Username</label>
            <input
              id="auth-username"
              name="username"
              placeholder="Choose a username"
              autoComplete="username"
              value={form.username}
              onChange={updateField}
              required
            />

            <div className="register-name-fields">
              <label htmlFor="first_name">
                First name
                <input
                  id="first_name"
                  name="first_name"
                  placeholder="First name"
                  autoComplete="given-name"
                  value={form.first_name}
                  onChange={updateField}
                  required
                />
              </label>
              <label htmlFor="last_name">
                Last name
                <input
                  id="last_name"
                  name="last_name"
                  placeholder="Last name"
                  autoComplete="family-name"
                  value={form.last_name}
                  onChange={updateField}
                  required
                />
              </label>
            </div>
            <label htmlFor="auth-email">
              Email
              <input
                id="auth-email"
                name="email"
                type="email"
                placeholder="you@example.org"
                autoComplete="email"
                value={form.email}
                onChange={updateField}
                required
              />
            </label>
            <div className="register-form-grid">
              <label htmlFor="country_code">
                Country code
                <select id="country_code" aria-label="Country calling code" defaultValue="+256">
                  <option value="+256">Uganda (+256)</option>
                </select>
              </label>
              <label htmlFor="phone_number">
                Phone number
                <input
                  id="phone_number"
                  name="phone_number"
                  type="tel"
                  placeholder="7XX XXX XXX"
                  autoComplete="tel-national"
                  inputMode="numeric"
                  pattern="7[0-9]{8}"
                  title="Enter 9 digits starting with 7."
                  maxLength={9}
                  value={form.phone_number}
                  onChange={updateField}
                  required
                />
              </label>
              <label htmlFor="account_type">
                Joining as
                <select
                  id="account_type"
                  name="account_type"
                  value={form.account_type}
                  onChange={updateField}
                  required
                >
                  <option value="individual">Individual</option>
                  <option value="partner">Partner</option>
                </select>
              </label>
              <label htmlFor="address">
                Town or city
                <input
                  id="address"
                  name="address"
                  placeholder="Kampala"
                  autoComplete="address-level2"
                  value={form.address}
                  onChange={updateField}
                  required
                />
              </label>
            </div>
          </>
        )}
        <label htmlFor="auth-password">Password</label>
        <div className="signup-password-field">
          <input
            id="auth-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            value={form.password}
            onChange={updateField}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>

        {!isLogin && (
          <>
            <label htmlFor="auth-password-confirm">Confirm password</label>
            <div className="signup-password-field">
              <input
                id="auth-password-confirm"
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
                aria-label={showPasswordConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                aria-pressed={showPasswordConfirm}
              >
                {showPasswordConfirm ? 'Hide' : 'Show'}
              </button>
            </div>
          </>
        )}

        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading
            ? isLogin ? 'Signing in...' : 'Creating account...'
            : isLogin ? 'Sign in' : 'Create my account'}
        </button>
        <p>
          {isLogin ? 'New to YDAA? ' : 'Already have an account? '}
          <Link to={isLogin ? '/register' : '/login'} state={location.state}>
            {isLogin ? 'Create an account' : 'Sign in'}
          </Link>
        </p>
      </form>
      {!isLogin && (
        <div className="login-hero-art register-hero-art">
          <img
            src="/ydaa-globe-art.jpg"
            alt="Illustration of the globe with Africa at its center"
          />
        </div>
      )}
      {isLogin && (
        <div className="login-hero-art">
          <img
            src="/ydaa-globe-art.jpg"
            alt="Illustration of the globe with Africa at its center"
          />
        </div>
      )}
    </main>
  )
}