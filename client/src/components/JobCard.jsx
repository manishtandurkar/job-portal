import { useNavigate } from 'react-router-dom'
import { formatSalary } from '../utils/salary'
import { badgeClass } from '../utils/badges'

export default function JobCard({ job }) {
  const navigate = useNavigate()

  return (
    <div className="job-card" onClick={() => navigate(`/jobs/${job.id}`)}>
      <div className="job-card-header">
        <div className="job-title">{job.title}</div>
        <div className="job-salary">{formatSalary(job.salary, job.currency)}</div>
      </div>
      <div className="job-meta">
        <span>🏢 {job.company}</span>
        <span>📍 {job.location}</span>
        <span><span className={`badge ${badgeClass(job.type)}`}>{job.type}</span></span>
      </div>
      <p className="job-desc">{job.description}</p>
      <div className="job-footer">
        <span className="job-date">📅 {job.posted_date}</span>
        <button
          className="btn btn-primary btn-sm"
          onClick={e => { e.stopPropagation(); navigate(`/apply/${job.id}`) }}
        >
          Apply Now
        </button>
      </div>
    </div>
  )
}
