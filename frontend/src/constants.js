// ── Complaint Categories (AI-aligned) ──────────────────────────────
export const COMPLAINT_CATEGORIES = [
  { value: 'ROADS_AND_INFRASTRUCTURE', label: 'Roads & Infrastructure' },
  { value: 'SANITATION',               label: 'Sanitation' },
  { value: 'WATER_SUPPLY',             label: 'Water Supply' },
  { value: 'STREET_LIGHTING',          label: 'Street Lighting' },
  { value: 'TRAFFIC_MANAGEMENT',       label: 'Traffic Management' },
  { value: 'DRAINAGE_AND_SEWERAGE',    label: 'Drainage & Sewerage' },
  { value: 'PUBLIC_SAFETY',            label: 'Public Safety' },
  { value: 'OTHER',                    label: 'Other' },
]

// ── Complaint Statuses (includes AI_CLASSIFIED) ────────────────────
export const COMPLAINT_STATUSES = [
  { value: 'SUBMITTED',      label: 'Submitted' },
  { value: 'AI_CLASSIFIED',  label: 'AI Classified' },
  { value: 'ASSIGNED',       label: 'Assigned' },
  { value: 'IN_PROGRESS',    label: 'In Progress' },
  { value: 'RESOLVED',       label: 'Resolved' },
  { value: 'CLOSED',         label: 'Closed' },
]

// ── Priority ────────────────────────────────────────────────────────
export const PRIORITIES = [
  { value: 'LOW',      label: 'Low',      color: 'emerald' },
  { value: 'MEDIUM',   label: 'Medium',   color: 'amber' },
  { value: 'HIGH',     label: 'High',     color: 'orange' },
  { value: 'CRITICAL', label: 'Critical', color: 'red' },
]

export function categoryLabel(value) {
  return COMPLAINT_CATEGORIES.find((c) => c.value === value)?.label || value
}

export function priorityLabel(value) {
  return PRIORITIES.find((p) => p.value === value)?.label || value
}
