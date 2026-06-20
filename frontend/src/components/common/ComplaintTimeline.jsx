import StatusBadge from './StatusBadge'

export default function ComplaintTimeline({ history }) {
  if (!history || history.length === 0) {
    return <p className="text-sm text-slate-500">No status updates yet.</p>
  }

  return (
    <ol className="relative border-l border-slate-200 pl-6">
      {history.map((entry) => (
        <li key={entry.id} className="mb-6 last:mb-0">
          <span className="absolute -left-[9px] flex h-4 w-4 items-center justify-center rounded-full bg-primary ring-4 ring-primary-50" />
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={entry.newStatus} />
            <span className="text-xs text-slate-400">
              {new Date(entry.timestamp).toLocaleString()}
            </span>
          </div>
          {entry.remarks && (
            <p className="mt-1 text-sm text-slate-600">{entry.remarks}</p>
          )}
          {entry.updatedByName && (
            <p className="mt-0.5 text-xs text-slate-400">by {entry.updatedByName}</p>
          )}
        </li>
      ))}
    </ol>
  )
}
