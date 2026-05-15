export default function ConfidenceIndicator({ confidence, label }) {
  if (!confidence || confidence === 'none') return null
  return (
    <span className={`confidence-indicator confidence-${confidence}`}>
      <span className="confidence-dot" />
      <span>{confidence === 'high' ? 'auto-filled' : confidence === 'medium' ? 'detected' : 'low confidence'}</span>
    </span>
  )
}
