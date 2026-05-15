const MAP = {
  'Full-time':  'badge-fulltime',
  'Part-time':  'badge-parttime',
  'Contract':   'badge-contract',
  'Remote':     'badge-remote',
  'Internship': 'badge-internship',
}

export const badgeClass = (type) => MAP[type] || 'badge-contract'
