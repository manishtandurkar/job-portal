import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import * as jobService from '../services/jobService'
import * as parserService from '../services/parserService'
import ConfidenceIndicator from '../components/ConfidenceIndicator'
import Spinner from '../components/Spinner'

const blankApp = () => ({ name: '', email: '', phone: '', skills: [], experience: '', coverLetter: '' })
const blankParsed = () => ({
  name: { confidence: 'none' },
  email: { confidence: 'none' },
  phone: { confidence: 'none' },
  skills: { confidence: 'none' },
  experience: { confidence: 'none' },
})

export default function ApplyPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [parsing, setParsing] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [resumeText, setResumeText] = useState('')
  const [charCount, setCharCount] = useState(0)
  const [pdfPages, setPdfPages] = useState(null)
  const [fileLoaded, setFileLoaded] = useState(false)
  const [application, setApplication] = useState(blankApp())
  const [parsedFields, setParsedFields] = useState(blankParsed())
  const [populatedFields, setPopulatedFields] = useState(new Set())

  const parseDebounceRef = useRef(null)

  useEffect(() => {
    jobService.getJob(id)
      .then(setJob)
      .catch(() => setError('Job listing not found.'))
      .finally(() => setLoading(false))
  }, [id])

  const markPopulated = useCallback(field => {
    setPopulatedFields(prev => new Set([...prev, field]))
    setTimeout(() => setPopulatedFields(prev => {
      const next = new Set(prev); next.delete(field); return next
    }), 1200)
  }, [])

  const animatePopulate = useCallback(result => {
    let delay = 0
    ;[['name', 'name'], ['email', 'email'], ['phone', 'phone'], ['experience', 'experience']].forEach(([field, key]) => {
      const parsed = result[field]
      if (parsed && parsed.value !== null) {
        setTimeout(() => {
          setApplication(prev => ({ ...prev, [key]: parsed.value }))
          markPopulated(field)
        }, delay)
        delay += 200
      }
    })
    if (result.skills?.value?.length) {
      setTimeout(() => setApplication(prev => ({ ...prev, skills: result.skills.value })), delay)
    }
  }, [markPopulated])

  const doParseResume = useCallback(text => {
    setParsing(true)
    parserService.parse(text)
      .then(result => { setParsedFields(result); animatePopulate(result) })
      .catch(() => {})
      .finally(() => setParsing(false))
  }, [animatePopulate])

  const handleResumeChange = e => {
    const text = e.target.value
    setResumeText(text)
    setCharCount(text.length)
    if (parseDebounceRef.current) clearTimeout(parseDebounceRef.current)
    if (text.length < 20) return
    parseDebounceRef.current = setTimeout(() => doParseResume(text), 500)
  }

  const handleFile = useCallback(file => {
    if (!file) return
    setError(null)
    const name = file.name.toLowerCase()
    if (name.endsWith('.pdf')) {
      setParsing(true)
      parserService.parsePdf(file)
        .then(result => {
          setResumeText(result.text)
          setCharCount(result.text.length)
          setPdfPages(result.pages)
          setFileLoaded(true)
          setParsedFields(result.parsed)
          animatePopulate(result.parsed)
        })
        .catch(err => setError(err.message || 'Could not parse PDF. Make sure it contains selectable text.'))
        .finally(() => setParsing(false))
    } else if (name.endsWith('.txt')) {
      const reader = new FileReader()
      reader.onload = e => {
        const text = e.target.result
        setResumeText(text)
        setCharCount(text.length)
        setPdfPages(null)
        setFileLoaded(true)
        doParseResume(text)
      }
      reader.readAsText(file)
    } else {
      setError('Only PDF or .txt files are supported.')
    }
  }, [animatePopulate, doParseResume])

  const onDragOver = e => { e.preventDefault(); setIsDragging(true) }
  const onDragLeave = () => setIsDragging(false)
  const onDrop = e => {
    e.preventDefault()
    setIsDragging(false)
    handleFile(e.dataTransfer.files[0])
  }
  const onFileSelect = e => {
    const file = e.target.files[0]
    e.target.value = ''
    handleFile(file)
  }

  const submit = async () => {
    setError(null)
    if (!application.name || !application.email) {
      setError('Name and email are required to submit your application.')
      return
    }
    setSubmitting(true)
    try {
      await jobService.submitApplication({
        job_id: id,
        name: application.name,
        email: application.email,
        phone: application.phone,
        skills: application.skills,
        experience: application.experience,
        resume_text: resumeText,
      })
      setSuccess(true)
    } catch (err) {
      setError(err.data?.error || 'Failed to submit. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const isPopulated = field => populatedFields.has(field)

  if (loading) return <div className="section"><div className="container"><Spinner /></div></div>

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 820 }}>
        {error && !job && <div className="alert alert-error">{error}</div>}

        {success && (
          <div className="success-screen">
            <div className="success-icon">🎉</div>
            <h2>Application Submitted!</h2>
            <p>Thank you for applying. The recruiter will be in touch soon.</p>
            <div style={{ marginTop: 24 }}>
              <button className="btn btn-primary" onClick={() => navigate('/jobs')}>Browse More Jobs</button>
            </div>
          </div>
        )}

        {job && !success && (
          <>
            <button className="btn btn-ghost btn-sm mb-2" onClick={() => navigate('/jobs')}>← Back to listings</button>

            <div className="job-detail-header mb-3">
              <div style={{ fontSize: '.85rem', color: 'var(--muted)', marginBottom: 4 }}>Applying for</div>
              <div className="job-detail-title">{job.title}</div>
              <div className="job-detail-meta">
                <span>🏢 {job.company}</span>
                <span>📍 {job.location}</span>
              </div>
            </div>

            {/* Step 1 */}
            <div className="card mb-3">
              <div className="card-header">
                Step 1 — Upload or Paste Your Resume
                {pdfPages && <span className="pdf-pages-badge">{pdfPages}-page PDF loaded</span>}
              </div>
              <div className="card-body">
                <div
                  className={`resume-drop-zone${isDragging ? ' dragging' : ''}${resumeText.length > 0 ? ' has-file' : ''}`}
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                >
                  <div className="drop-icon">{resumeText.length > 0 ? '✅' : '📄'}</div>
                  {resumeText.length > 0
                    ? <p style={{ color: 'var(--success)', fontWeight: 600 }}>File loaded — fields auto-filled below</p>
                    : <p><strong>Drag &amp; drop your PDF or .txt resume here</strong></p>
                  }
                  {!resumeText.length && (
                    <p style={{ marginTop: 4 }}>Supports <strong>PDF</strong> and <strong>.txt</strong> &nbsp;·&nbsp; Max 10 MB</p>
                  )}
                  <div style={{ marginTop: 14 }}>
                    <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                      📂 Browse File
                      <input
                        type="file"
                        accept=".pdf,.txt,application/pdf,text/plain"
                        style={{ display: 'none' }}
                        onChange={onFileSelect}
                      />
                    </label>
                  </div>
                </div>

                {fileLoaded ? (
                  <div style={{ marginTop: 12, fontSize: '.85rem', color: 'var(--muted)' }}>
                    <span>{charCount} characters loaded. </span>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '2px 8px', fontSize: '.8rem' }}
                      onClick={() => { setResumeText(''); setCharCount(0); setFileLoaded(false); setPdfPages(null); setParsedFields(blankParsed()); setApplication(blankApp()) }}
                    >
                      Clear &amp; paste instead
                    </button>
                  </div>
                ) : (
                  <div className="form-group mt-2">
                    <textarea
                      className="form-control"
                      rows={10}
                      value={resumeText}
                      onChange={handleResumeChange}
                      placeholder="Paste resume text here…"
                    />
                    <div className="char-counter">{charCount} characters</div>
                  </div>
                )}

                {parsing && (
                  <div style={{ fontSize: '.85rem', color: 'var(--accent)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Spinner inline />
                      Parsing resume…
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Step 2 */}
            <div className="card mb-3">
              <div className="card-header">Step 2 — Review Your Information</div>
              <div className="card-body">
                {error && <div className="alert alert-error">{error}</div>}

                <div className="form-row">
                  <div className="parsed-field-group">
                    <div className="parsed-field-label">
                      <label>Full Name <span style={{ color: 'var(--danger)' }}>*</span></label>
                      <ConfidenceIndicator confidence={parsedFields.name?.confidence} label="Name" />
                    </div>
                    <input
                      type="text"
                      className={`form-control${isPopulated('name') ? ' field-populated' : ''}`}
                      value={application.name}
                      onChange={e => setApplication(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Your full name"
                      aria-label="Full name"
                    />
                  </div>
                  <div className="parsed-field-group">
                    <div className="parsed-field-label">
                      <label>Email <span style={{ color: 'var(--danger)' }}>*</span></label>
                      <ConfidenceIndicator confidence={parsedFields.email?.confidence} label="Email" />
                    </div>
                    <input
                      type="email"
                      className={`form-control${isPopulated('email') ? ' field-populated' : ''}`}
                      value={application.email}
                      onChange={e => setApplication(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="you@example.com"
                      aria-label="Email"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="parsed-field-group">
                    <div className="parsed-field-label">
                      <label>Phone</label>
                      <ConfidenceIndicator confidence={parsedFields.phone?.confidence} label="Phone" />
                    </div>
                    <input
                      type="tel"
                      className={`form-control${isPopulated('phone') ? ' field-populated' : ''}`}
                      value={application.phone}
                      onChange={e => setApplication(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="parsed-field-group">
                    <div className="parsed-field-label">
                      <label>Years of Experience</label>
                      <ConfidenceIndicator confidence={parsedFields.experience?.confidence} label="Exp" />
                    </div>
                    <input
                      type="number"
                      className={`form-control${isPopulated('experience') ? ' field-populated' : ''}`}
                      value={application.experience}
                      onChange={e => setApplication(prev => ({ ...prev, experience: e.target.value }))}
                      placeholder="e.g. 3"
                      min={0}
                    />
                  </div>
                </div>

                <div className="parsed-field-group">
                  <div className="parsed-field-label">
                    <label>Detected Skills</label>
                    <ConfidenceIndicator confidence={parsedFields.skills?.confidence} label="Skills" />
                  </div>
                  {application.skills.length > 0
                    ? <div className="skills-list">{application.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}</div>
                    : <p style={{ fontSize: '.85rem', color: 'var(--muted)' }}>Paste your resume above to detect skills automatically.</p>
                  }
                </div>

                <div className="form-group">
                  <label>Cover Letter (optional)</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    value={application.coverLetter}
                    onChange={e => setApplication(prev => ({ ...prev, coverLetter: e.target.value }))}
                    placeholder="Tell us why you're a great fit…"
                  />
                </div>

                <button className="btn btn-primary btn-lg" onClick={submit} disabled={submitting}>
                  {submitting && <Spinner inline />}
                  {submitting ? 'Submitting…' : 'Submit Application'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
