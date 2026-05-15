import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">Job<span>Portal</span></div>
        <p className="footer-tagline">
          Connecting job seekers with opportunities. AI-powered resume parsing makes applying fast and friction-free.
        </p>
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/jobs">Browse Jobs</Link>
          <Link to="/login">Recruiter Login</Link>
          <a href="/data/jobs.xml" target="_blank" rel="noreferrer">XML Feed</a>
        </div>
        <p className="footer-copy">&copy; 2026 JobPortal &mdash; SDG 8: Decent Work &amp; Economic Growth</p>
      </div>
    </footer>
  )
}
