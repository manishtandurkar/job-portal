import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import * as jobService from '../services/jobService'
import JobCard from '../components/JobCard'
import Spinner from '../components/Spinner'

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchLocation, setSearchLocation] = useState('')
  const [featuredJobs, setFeaturedJobs] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    setLoading(true)
    jobService.getJobs()
      .then(jobs => setFeaturedJobs(jobs.slice(0, 3)))
      .catch(() => setError('Could not load jobs. Make sure PHP is running.'))
      .finally(() => setLoading(false))
  }, [])

  const search = () => {
    const params = new URLSearchParams()
    if (searchQuery.trim()) params.set('search', searchQuery.trim())
    if (searchLocation.trim()) params.set('location', searchLocation.trim())
    navigate('/jobs?' + params.toString())
  }

  const handleKey = e => { if (e.key === 'Enter') search() }

  return (
    <>
      <div className="hero">
        <div className="hero-content">
          <h1>Find Your <span>Dream Job</span></h1>
          <p>Search curated listings and apply in minutes with our AI-powered resume parser.</p>
          <div className="search-bar">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Job title, company, or keyword"
              aria-label="Search query"
            />
            <input
              type="text"
              value={searchLocation}
              onChange={e => setSearchLocation(e.target.value)}
              onKeyDown={handleKey}
              placeholder="City, state, or Remote"
              aria-label="Location"
            />
            <button className="btn btn-primary btn-lg" onClick={search}>Search Jobs</button>
          </div>
        </div>
        <div className="hero-stats">
          <div className="hero-stat">
            <div className="num">{featuredJobs.length + 37}+</div>
            <div className="lbl">Open Positions</div>
          </div>
          <div className="hero-stat">
            <div className="num">100%</div>
            <div className="lbl">Free to Apply</div>
          </div>
          <div className="hero-stat">
            <div className="num">AI</div>
            <div className="lbl">Resume Parser</div>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div className="flex justify-between items-center mb-3">
            <div>
              <div className="section-label" style={{ marginBottom: 10 }}>Open Positions</div>
              <h2 style={{ margin: 0 }}>Featured Listings</h2>
            </div>
            <a href="/jobs" onClick={e => { e.preventDefault(); navigate('/jobs') }} className="btn btn-outline">
              View All Jobs →
            </a>
          </div>

          {loading && <Spinner />}
          {error && !loading && <div className="alert alert-error">{error}</div>}

          {!loading && featuredJobs.length > 0 && (
            <div className="jobs-grid">
              {featuredJobs.map(job => <JobCard key={job.id} job={job} />)}
            </div>
          )}

          {!loading && !featuredJobs.length && !error && (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No listings yet</h3>
              <p>Check back soon or <a href="/login" onClick={e => { e.preventDefault(); navigate('/login') }}>log in as a recruiter</a> to post jobs.</p>
            </div>
          )}
        </div>
      </div>

      <div className="section how-it-works">
        <div className="container text-center">
          <div className="section-label">Simple Process</div>
          <h2 className="mb-3">How It Works</h2>
          <p className="section-subtitle">Three steps from browsing to applying — no account required.</p>
          <div className="how-grid">
            <div className="how-step">
              <div className="how-icon">🔍</div>
              <div className="how-num">01</div>
              <h3>Search</h3>
              <p>Browse curated listings filtered by role, location, type, or salary range.</p>
            </div>
            <div className="how-step">
              <div className="how-icon">📄</div>
              <div className="how-num">02</div>
              <h3>Parse</h3>
              <p>Paste or drop your resume — our AI parser extracts your info automatically.</p>
            </div>
            <div className="how-step">
              <div className="how-icon">🚀</div>
              <div className="how-num">03</div>
              <h3>Apply</h3>
              <p>Review the pre-filled form and submit your application in under a minute.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
