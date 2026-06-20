const PRIORITY_STYLES = {
  LOW:      'bg-emerald-100 text-emerald-700 border-emerald-300',
  MEDIUM:   'bg-amber-100   text-amber-700   border-amber-300',
  HIGH:     'bg-orange-100  text-orange-700  border-orange-300',
  CRITICAL: 'bg-red-100     text-red-700     border-red-400',
}

const PRIORITY_ICONS = {
  LOW:      '🟢',
  MEDIUM:   '🟡',
  HIGH:     '🟠',
  CRITICAL: '🔴',
}

export default function PriorityBadge({ priority }) {
  if (!priority) return null
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.MEDIUM
  const icon  = PRIORITY_ICONS[priority]  || '⚪'
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}>
      <span>{icon}</span>
      {priority.charAt(0) + priority.slice(1).toLowerCase()}
    </span>
  )
}
