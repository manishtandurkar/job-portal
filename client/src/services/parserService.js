import { parse as parseLocal } from '../utils/parser'

export const parse = async (text) => {
  try {
    const controller = new AbortController()
    const tid = setTimeout(() => controller.abort(), 3000)
    const res = await fetch('/parse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    })
    clearTimeout(tid)
    if (res.ok) {
      const data = await res.json()
      return data.data
    }
  } catch {}
  return parseLocal(text)
}

export const parsePdf = async (file) => {
  const formData = new FormData()
  formData.append('file', file)
  const res = await fetch('/parse-pdf', { method: 'POST', body: formData })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || 'PDF parsing failed')
  }
  const data = await res.json()
  return { parsed: data.data, text: data.text, pages: data.pages }
}
