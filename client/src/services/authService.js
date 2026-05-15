const api = async (url, options = {}) => {
  const res = await fetch(url, options)
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || 'Request failed'), { data })
  return data
}

export const checkAuth = () => api('/php/auth.php?action=check')

export const login = (username, password, remember) => {
  const body =
    'username=' + encodeURIComponent(username) +
    '&password=' + encodeURIComponent(password) +
    '&remember=' + (remember ? '1' : '0')
  return api('/php/auth.php?action=login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
}

export const logout = () =>
  api('/php/auth.php?action=logout', { method: 'POST' })
