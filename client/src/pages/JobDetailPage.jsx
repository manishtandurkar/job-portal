import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import * as jobService from '../services/jobService'
import { formatSalary } from '../utils/salary'
import { badgeClass } from '../utils/badges'
import Spinner from '../components/Spinner'

export default function JobDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    jobService.getJob(id)
      .then(setJob)
      .catch(() => setError('Job listing not found.'))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 800 }}>
        {loading && <Spinner />}
        {error && <div className="alert alert-error">{error}</div>}
        {job && !loading && (
          <>
            <button className="btn btn-ghost btn-sm mb-2" onClick={() => navigate('/jobs')}>
              ← Back to listings
            </button>
            <div className="job-detail-header">
              <div className="job-detail-title">{job.title}</div>
              <div className="job-detail-meta">
                <span>🏢 {job.company}</span>
                <span>📍 {job.location}</span>
                <span><span className={`badge ${badgeClass(job.type)}`}>{job.type}</span></span>
                <span>📅 Posted {job.posted_date}</span>
              </div>
              <div className="flex items-center justify-between" style={{ flexWrap: 'wrap', gap: 12 }}>
                <div className="job-detail-salary">{formatSalary(job.salary, job.currency)}</div>
                <button className="btn btn-primary btn-lg" onClick={() => navigate(`/apply/${job.id}`)}>
                  Apply for this Job
                </button>
              </div>
            </div>
            <div className="job-description-body">
              <h3 style={{ marginBottom: 14 }}>About this Role</h3>
              <p style={{ whiteSpace: 'pre-line' }}>{job.description}</p>
              <div style={{ marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
                <button className="btn btn-primary" onClick={() => navigate(`/apply/${job.id}`)}>Apply Now →</button>
                <button className="btn btn-ghost" style={{ marginLeft: 10 }} onClick={() => navigate('/jobs')}>Back to Listings</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
