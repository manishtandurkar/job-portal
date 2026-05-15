import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import * as jobService from '../services/jobService'
import JobCard from '../components/JobCard'
import Spinner from '../components/Spinner'

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote']

export default function JobsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [filters, setFilters] = useState({
    search:    searchParams.get('search')    || '',
    location:  searchParams.get('location')  || '',
    type:      searchParams.get('type')      || '',
    minSalary: searchParams.get('min_salary') || '',
    maxSalary: searchParams.get('max_salary') || '',
  })
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const loadJobs = (f = filters) => {
    setLoading(true)
    setError(null)
    const params = {}
    if (f.search)    params.search     = f.search
    if (f.location)  params.location   = f.location
    if (f.type)      params.type       = f.type
    if (f.minSalary) params.min_salary = f.minSalary
    if (f.maxSalary) params.max_salary = f.maxSalary
    jobService.getJobs(params)
      .then(setJobs)
      .catch(() => setError('Failed to load job listings. Is PHP running?'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadJobs() }, []) // eslint-disable-line

  const applyFilters = () => loadJobs(filters)
  const clearFilters = () => {
    const blank = { search: '', location: '', type: '', minSalary: '', maxSalary: '' }
    setFilters(blank)
    loadJobs(blank)
  }

  const upd = key => e => setFilters(prev => ({ ...prev, [key]: e.target.value }))
  const handleKey = e => { if (e.key === 'Enter') applyFilters() }

  return (
    <div className="section">
      <div className="container">
        <div className="page-header">
          <h2>Job Listings</h2>
          <p>Find the right opportunity for you.</p>
        </div>

        <div className="page-layout">
          <aside className="filters-panel">
            <div className="card">
              <div className="card-header">🔎 Filter Results</div>
              <div className="card-body">
                <div className="form-group">
                  <label>Search</label>
                  <input type="text" className="form-control" value={filters.search} onChange={upd('search')} onKeyDown={handleKey} placeholder="Title, company, keyword" />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input type="text" className="form-control" value={filters.location} onChange={upd('location')} onKeyDown={handleKey} placeholder="City or Remote" />
                </div>
                <div className="form-group">
                  <label>Job Type</label>
                  <select className="form-control" value={filters.type} onChange={upd('type')}>
                    <option value="">All Types</option>
                    {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Min Salary</label>
                  <input type="number" className="form-control" value={filters.minSalary} onChange={upd('minSalary')} placeholder="e.g. 60000" min="0" />
                </div>
                <div className="form-group">
                  <label>Max Salary</label>
                  <input type="number" className="form-control" value={filters.maxSalary} onChange={upd('maxSalary')} placeholder="e.g. 150000" min="0" />
                </div>
                <div className="flex gap-1" style={{ flexDirection: 'column' }}>
                  <button className="btn btn-primary" onClick={applyFilters}>Apply Filters</button>
                  <button className="btn btn-ghost" onClick={clearFilters}>Clear All</button>
                </div>
              </div>
            </div>
            <div className="mt-2" style={{ fontSize: '.8rem', color: 'var(--muted)', padding: '0 4px' }}>
              <a href="/data/jobs.xml" target="_blank" rel="noreferrer">📄 View XML/XSLT feed</a>
            </div>
          </aside>

          <div>
            {!loading && (
              <div className="results-count">
                {jobs.length} result{jobs.length !== 1 ? 's' : ''} found
              </div>
            )}
            {loading && <Spinner />}
            {error && !loading && <div className="alert alert-error">{error}</div>}
            {!loading && jobs.length > 0 && (
              <div className="jobs-grid">
                {jobs.map(job => <JobCard key={job.id} job={job} />)}
              </div>
            )}
            {!loading && !jobs.length && !error && (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h3>No results found</h3>
                <p>Try adjusting your filters or <button className="btn btn-ghost btn-sm" onClick={clearFilters}>clear all</button>.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
