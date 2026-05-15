export function formatSalary(salary, currency) {
  if (!salary) return ''
  if (currency === 'INR') {
    const lpa = Math.round(salary / 100000)
    return `₹${lpa} LPA`
  }
  return `$${Number(salary).toLocaleString()}/yr`
}
