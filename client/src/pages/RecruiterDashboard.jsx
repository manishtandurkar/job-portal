import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import * as jobService from '../services/jobService'
import { formatSalary } from '../utils/salary'
import { badgeClass } from '../utils/badges'
import Spinner from '../components/Spinner'
import Toast from '../components/Toast'

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote']
const blankJob = () => ({ title: '', company: '', location: '', type: 'Full-time', salary: '', currency: 'INR', description: '' })

export default function RecruiterDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [toast, setToast] = useState(null)
  const [activeTab, setActiveTab] = useState('listings')
  const [newJob, setNewJob] = useState(blankJob())
  const [editingJob, setEditingJob] = useState(null)
  const [appsView, setAppsView] = useState(null)

  const loadJobs = useCallback(() => {
    setLoading(true); setError(null)
    jobService.getJobs()
      .then(setJobs)
      .catch(() => setError('Failed to load job listings.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { loadJobs() }, [loadJobs])

  const flash = msg => setToast(msg)

  const handleLogout = async () => { await logout(); navigate('/') }

  const updNew = key => e => setNewJob(prev => ({ ...prev, [key]: e.target.value }))
  const updEdit = key => e => setEditingJob(prev => ({ ...prev, [key]: e.target.value }))

  const postJob = async e => {
    e.preventDefault()
    setError(null)
    if (!newJob.title || !newJob.company || !newJob.location || !newJob.description) {
      setError('Title, company, location and description are required.'); return
    }
    setLoading(true)
    try {
      await jobService.createJob(newJob)
      flash('Job posted successfully!')
      setNewJob(blankJob()); setActiveTab('listings'); loadJobs()
    } catch (err) {
      setError(err.data?.error || 'Failed to post job.')
    } finally { setLoading(false) }
  }

  const saveEdit = async e => {
    e.preventDefault()
    setLoading(true); setError(null)
    try {
      await jobService.updateJob(editingJob.id, editingJob)
      flash('Job updated successfully!')
      setEditingJob(null); setActiveTab('listings'); loadJobs()
    } catch { setError('Failed to update job.') }
    finally { setLoading(false) }
  }

  const deleteJob = async id => {
    if (!window.confirm('Delete this job listing? This cannot be undone.')) return
    setLoading(true)
    try {
      await jobService.deleteJob(id)
      flash('Job deleted.'); loadJobs()
    } catch { setError('Failed to delete job.') }
    finally { setLoading(false) }
  }

  const viewApplications = job => {
    setAppsView({ job, list: [], loading: true, error: null })
    setActiveTab('applications')
    jobService.getApplications(job.id)
      .then(list => setAppsView(prev => ({ ...prev, list })))
      .catch(() => setAppsView(prev => ({ ...prev, error: 'Failed to load applications.' })))
      .finally(() => setAppsView(prev => ({ ...prev, loading: false })))
  }

  const tabBtn = (tab, label) => (
    <button
      key={tab}
      className={`tab-btn${activeTab === tab ? ' active' : ''}`}
      onClick={() => setActiveTab(tab)}
    >
      {label}
    </button>
  )

  return (
    <div className="section">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h2>Recruiter Dashboard</h2>
            <p>Welcome back, {user?.username}!</p>
          </div>
          <button className="btn btn-ghost" onClick={handleLogout}>Sign Out</button>
        </div>

        <Toast message={toast} onClose={() => setToast(null)} />
        {error && <div className="alert alert-error">{error}</div>}

        <div className="tabs">
          {tabBtn('listings', `📋 My Listings (${jobs.length})`)}
          {tabBtn('post', '➕ Post New Job')}
          {activeTab === 'edit' && <button className="tab-btn active">✏️ Edit Job</button>}
          {activeTab === 'applications' && <button className="tab-btn active">📩 Applications</button>}
        </div>

        {/* Listings */}
        {activeTab === 'listings' && (
          <>
            {loading && <Spinner />}
            {!loading && jobs.length > 0 && (
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>#</th><th>Title</th><th>Company</th><th>Location</th>
                    <th>Type</th><th>Salary</th><th>Posted</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map(job => (
                    <tr key={job.id}>
                      <td>{job.id}</td>
                      <td><strong>{job.title}</strong></td>
                      <td style={{ whiteSpace: 'nowrap' }}>{job.company}</td>
                      <td>{job.location}</td>
                      <td style={{ whiteSpace: 'nowrap' }}><span className={`badge ${badgeClass(job.type)}`}>{job.type}</span></td>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatSalary(job.salary, job.currency)}</td>
                      <td style={{ whiteSpace: 'nowrap' }}>{job.posted_date}</td>
                      <td>
                        <div className="actions">
                          <button className="btn btn-ghost btn-sm" title="Applications" onClick={() => viewApplications(job)}>📩</button>
                          <button className="btn btn-ghost btn-sm" title="Edit" onClick={() => { setEditingJob({ ...job }); setActiveTab('edit') }}>✏️</button>
                          <button className="btn btn-danger btn-sm" title="Delete" onClick={() => deleteJob(job.id)}>🗑</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {!loading && !jobs.length && (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <h3>No listings yet</h3>
                <p>Post your first job to get started.</p>
                <button className="btn btn-primary mt-2" onClick={() => setActiveTab('post')}>Post a Job</button>
              </div>
            )}
          </>
        )}

        {/* Post */}
        {activeTab === 'post' && (
          <div className="card" style={{ maxWidth: 640 }}>
            <div className="card-header">Post a New Job Listing</div>
            <div className="card-body">
              <form onSubmit={postJob} noValidate>
                <div className="form-row">
                  <div className="form-group">
                    <label>Job Title <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input type="text" className="form-control" value={newJob.title} onChange={updNew('title')} placeholder="e.g. Senior Developer" />
                  </div>
                  <div className="form-group">
                    <label>Company <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input type="text" className="form-control" value={newJob.company} onChange={updNew('company')} placeholder="Company name" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Location <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input type="text" className="form-control" value={newJob.location} onChange={updNew('location')} placeholder="e.g. Bengaluru, Karnataka" />
                  </div>
                  <div className="form-group">
                    <label>Employment Type</label>
                    <select className="form-control" value={newJob.type} onChange={updNew('type')}>
                      {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Annual Salary (₹)</label>
                    <input type="number" className="form-control" value={newJob.salary} onChange={updNew('salary')} placeholder="e.g. 1200000" min="0" />
                  </div>
                  <div className="form-group">
                    <label>Currency</label>
                    <select className="form-control" value={newJob.currency} onChange={updNew('currency')}>
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Job Description <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <textarea className="form-control" rows={6} value={newJob.description} onChange={updNew('description')} placeholder="Describe the role, responsibilities, and requirements…" />
                </div>
                <div className="flex gap-1">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading && <Spinner inline />}
                    {loading ? 'Posting…' : 'Post Job'}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => setActiveTab('listings')}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit */}
        {activeTab === 'edit' && editingJob && (
          <div className="card" style={{ maxWidth: 640 }}>
            <div className="card-header">Edit Job #{editingJob.id}</div>
            <div className="card-body">
              <form onSubmit={saveEdit} noValidate>
                <div className="form-row">
                  <div className="form-group">
                    <label>Job Title</label>
                    <input type="text" className="form-control" value={editingJob.title} onChange={updEdit('title')} />
                  </div>
                  <div className="form-group">
                    <label>Company</label>
                    <input type="text" className="form-control" value={editingJob.company} onChange={updEdit('company')} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Location</label>
                    <input type="text" className="form-control" value={editingJob.location} onChange={updEdit('location')} />
                  </div>
                  <div className="form-group">
                    <label>Type</label>
                    <select className="form-control" value={editingJob.type} onChange={updEdit('type')}>
                      {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Annual Salary</label>
                    <input type="number" className="form-control" value={editingJob.salary} onChange={updEdit('salary')} min="0" />
                  </div>
                  <div className="form-group">
                    <label>Currency</label>
                    <select className="form-control" value={editingJob.currency || 'INR'} onChange={updEdit('currency')}>
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea className="form-control" rows={6} value={editingJob.description} onChange={updEdit('description')} />
                </div>
                <div className="flex gap-1">
                  <button type="submit" className="btn btn-success" disabled={loading}>
                    {loading ? 'Saving…' : 'Save Changes'}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => { setEditingJob(null); setActiveTab('listings') }}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Applications */}
        {activeTab === 'applications' && appsView && (
          <>
            <div className="flex items-center gap-2 mb-3">
              <button className="btn btn-ghost btn-sm" onClick={() => { setAppsView(null); setActiveTab('listings') }}>← Back</button>
              <h3>Applications for: {appsView.job.title}</h3>
            </div>
            {appsView.loading && <Spinner />}
            {appsView.error && <div className="alert alert-error">{appsView.error}</div>}
            {!appsView.loading && appsView.list.length > 0 && appsView.list.map(app => (
              <div key={app.id} className="app-card">
                <div className="app-card-header">
                  <span className="app-name">{app.name}</span>
                  <span className="app-date">{app.submitted_at}</span>
                </div>
                <div className="app-meta">
                  <span>✉️ {app.email}</span>
                  {app.phone && <span>📞 {app.phone}</span>}
                  {app.experience > 0 && <span>🕒 {app.experience} yrs exp</span>}
                </div>
                {app.skills && (
                  <div style={{ marginTop: 8 }}>
                    <div className="skills-list">
                      {app.skills.split(', ').filter(Boolean).map((s, i) => (
                        <span key={i} className="skill-tag">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
            {!appsView.loading && !appsView.list.length && !appsView.error && (
              <div className="empty-state">
                <div className="empty-icon">📩</div>
                <h3>No applications yet</h3>
                <p>Applications will appear here once job seekers apply.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
