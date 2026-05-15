const buildQuery = (params = {}) => {
  const q = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => { if (v !== '' && v != null) q.set(k, v) })
  const s = q.toString()
  return s ? '?' + s : ''
}

const api = async (url, options = {}) => {
  const res = await fetch(url, options)
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw Object.assign(new Error(err.error || 'Request failed'), { data: err })
  }
  return res.json()
}

export const getJobs = (filters = {}) =>
  api('/php/jobs.php' + buildQuery(filters))

export const getJob = (id) =>
  api('/php/jobs.php?id=' + id)

export const createJob = (data) =>
  api('/php/jobs.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

export const updateJob = (id, data) =>
  api('/php/jobs.php?id=' + id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

export const deleteJob = (id) =>
  api('/php/jobs.php?id=' + id, { method: 'DELETE' })

export const submitApplication = (data) =>
  api('/php/apply.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

export const getApplications = (jobId) =>
  api('/php/apply.php?job_id=' + jobId)
