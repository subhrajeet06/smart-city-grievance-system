export default function EscalationTimeline({ escalations }) {
  if (!escalations || escalations.length === 0) return null

  const levelLabel = (level) => {
    switch (level) {
      case 1: return 'Escalated to Senior Officer'
      case 2: return 'Escalated to Department Head'
      case 3: return 'Escalated to Municipal Commissioner'
      default: return `Level ${level} Escalation`
    }
  }

  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="text-lg">⚠️</span>
        <h3 className="text-sm font-semibold text-red-800">Escalation History</h3>
      </div>
      <ol className="relative border-l border-red-200 pl-5">
        {escalations.map((e) => (
          <li key={e.id} className="mb-4 last:mb-0">
            <span className="absolute -left-[7px] h-3.5 w-3.5 rounded-full border-2 border-red-400 bg-red-100" />
            <p className="text-sm font-semibold text-red-800">{levelLabel(e.escalationLevel)}</p>
            <p className="text-xs text-red-600">{new Date(e.escalationTime).toLocaleString()}</p>
            {e.reason && <p className="mt-1 text-xs text-red-500">{e.reason}</p>}
          </li>
        ))}
      </ol>
    </div>
  )
}
