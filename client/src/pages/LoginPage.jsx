import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/Spinner'

export default function LoginPage() {
  const { user, loading: authLoading, login } = useAuth()
  const navigate = useNavigate()
  const [credentials, setCredentials] = useState({ username: '', password: '', remember: false })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!authLoading && user) navigate('/recruiter/dashboard', { replace: true })
  }, [user, authLoading, navigate])

  const upd = key => e =>
    setCredentials(prev => ({ ...prev, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    setError(null)
    if (!credentials.username || !credentials.password) {
      setError('Please enter your username and password.')
      return
    }
    setLoading(true)
    try {
      await login(credentials.username, credentials.password, credentials.remember)
      navigate('/recruiter/dashboard')
    } catch (err) {
      setError(err.data?.error || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) return <Spinner />

  return (
    <div className="login-wrap">
      <div className="login-card card">
        <div className="card-body">
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 8 }}>🔐</div>
            <h2 className="login-title">Recruiter Login</h2>
            <p className="login-subtitle">Sign in to post and manage job listings.</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                className="form-control"
                value={credentials.username}
                onChange={upd('username')}
                placeholder="recruiter"
                autoComplete="username"
                autoFocus
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="form-control"
                value={credentials.password}
                onChange={upd('password')}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
            <div className="form-group">
              <label className="checkbox-group">
                <input type="checkbox" checked={credentials.remember} onChange={upd('remember')} />
                Remember me for 7 days
              </label>
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading && <Spinner inline />}
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div className="demo-credentials">
            <div className="demo-credentials-label">Demo credentials</div>
            <div className="demo-credentials-row">
              <span className="demo-cred-item">
                <span className="demo-cred-key">Username</span>
                <span className="demo-cred-val">recruiter</span>
              </span>
              <span className="demo-cred-item">
                <span className="demo-cred-key">Password</span>
                <span className="demo-cred-val">recruiter123</span>
              </span>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: 16, fontSize: '.85rem', color: 'var(--muted)' }}>
            Looking for a job? <a href="/jobs" onClick={e => { e.preventDefault(); navigate('/jobs') }}>Browse listings →</a>
          </div>
        </div>
      </div>
    </div>
  )
}
