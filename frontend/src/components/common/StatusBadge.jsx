const STATUS_STYLES = {
  SUBMITTED:      'bg-slate-100   text-slate-700  border-slate-300',
  AI_CLASSIFIED:  'bg-purple-100  text-purple-700 border-purple-300',
  ASSIGNED:       'bg-blue-100    text-blue-700   border-blue-300',
  IN_PROGRESS:    'bg-amber-100   text-amber-700  border-amber-300',
  RESOLVED:       'bg-emerald-100 text-emerald-700 border-emerald-300',
  CLOSED:         'bg-gray-200    text-gray-600   border-gray-300',
}

const STATUS_LABELS = {
  SUBMITTED:      'Submitted',
  AI_CLASSIFIED:  'AI Classified',
  ASSIGNED:       'Assigned',
  IN_PROGRESS:    'In Progress',
  RESOLVED:       'Resolved',
  CLOSED:         'Closed',
}

const STATUS_ICONS = {
  SUBMITTED:      '📥',
  AI_CLASSIFIED:  '🤖',
  ASSIGNED:       '📌',
  IN_PROGRESS:    '🔧',
  RESOLVED:       '✅',
  CLOSED:         '🔒',
}

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.SUBMITTED
  const label = STATUS_LABELS[status] || status
  const icon  = STATUS_ICONS[status]  || '•'
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}>
      <span className="text-[11px]">{icon}</span>
      {label}
    </span>
  )
}
