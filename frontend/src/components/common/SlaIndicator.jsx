export default function SlaIndicator({ slaDeadline, slaBreached, status }) {
  if (!slaDeadline) return null
  if (status === 'RESOLVED' || status === 'CLOSED') return null

  const deadline = new Date(slaDeadline)
  const now = new Date()
  const diffMs = deadline - now
  const diffHours = diffMs / (1000 * 60 * 60)

  if (slaBreached || diffMs <= 0) {
    return (
      <div className="flex items-center gap-1.5 rounded-md border border-red-300 bg-red-50 px-3 py-1.5">
        <span className="text-sm">⚠️</span>
        <span className="text-xs font-semibold text-red-700">SLA Breached</span>
      </div>
    )
  }

  if (diffHours <= 6) {
    return (
      <div className="flex items-center gap-1.5 rounded-md border border-orange-300 bg-orange-50 px-3 py-1.5">
        <span className="text-sm">🔔</span>
        <span className="text-xs font-semibold text-orange-700">
          SLA Due in {Math.ceil(diffHours)}h
        </span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5">
      <span className="text-sm">⏰</span>
      <span className="text-xs text-slate-500">
        SLA: {deadline.toLocaleDateString()} {deadline.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
    </div>
  )
}
