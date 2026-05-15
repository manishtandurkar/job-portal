export default function Spinner({ inline = false }) {
  if (inline) {
    return (
      <span
        className="spinner"
        style={{ width: 14, height: 14, borderWidth: 2, display: 'inline-block', marginRight: 4 }}
      />
    )
  }
  return (
    <div className="spinner-wrap">
      <div className="spinner" />
      <p>Loading…</p>
    </div>
  )
}
