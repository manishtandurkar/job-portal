import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../hooks/useTheme'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { dark, toggle } = useTheme()

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-brand">Job<span>Portal</span></Link>
        <div className="nav-links">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/jobs">Jobs</NavLink>
          {user ? (
            <>
              <NavLink to="/recruiter/dashboard" className="btn-nav">Dashboard</NavLink>
              <button onClick={handleLogout} className="btn btn-ghost btn-sm" style={{ marginLeft: 6 }}>
                Sign Out
              </button>
            </>
          ) : (
            <NavLink to="/login" className="btn-nav">Recruiter Login</NavLink>
          )}
          <button onClick={toggle} className="theme-toggle" title={dark ? 'Switch to light mode' : 'Switch to dark mode'} style={{ marginLeft: 8 }}>
            {dark ? '☀️' : '🌙'}
          </button>
        </div>
      </div>
    </nav>
  )
}
