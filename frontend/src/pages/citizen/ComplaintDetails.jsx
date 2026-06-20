import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import StatusBadge from '../../components/common/StatusBadge'
import PriorityBadge from '../../components/common/PriorityBadge'
import AiClassificationCard from '../../components/common/AiClassificationCard'
import SlaIndicator from '../../components/common/SlaIndicator'
import ComplaintTimeline from '../../components/common/ComplaintTimeline'
import EscalationTimeline from '../../components/common/EscalationTimeline'
import { complaintApi } from '../../api'
import { categoryLabel } from '../../constants'

export default function ComplaintDetails() {
  const { id } = useParams()
  const [complaint, setComplaint] = useState(null)
  const [history, setHistory] = useState([])
  const [escalations, setEscalations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = useCallback(() => {
    Promise.all([
      complaintApi.getById(id),
      complaintApi.getTracking(id),
      complaintApi.getEscalations(id),
    ])
      .then(([cRes, hRes, eRes]) => {
        setComplaint(cRes.data)
        setHistory(hRes.data)
        setEscalations(eRes.data)
      })
      .catch(() => setError('Failed to load complaint details'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    loadData()
    // Auto-refresh while AI is still processing
    const interval = setInterval(() => {
      if (complaint && (complaint.status === 'SUBMITTED' || complaint.status === 'AI_CLASSIFIED')) {
        loadData()
      }
    }, 5000)
    return () => clearInterval(interval)
  }, [loadData, complaint?.status])

  if (loading) return <DashboardLayout><p className="text-sm text-slate-500">Loading…</p></DashboardLayout>
  if (error || !complaint) return <DashboardLayout><p className="text-sm text-red-600">{error || 'Complaint not found'}</p></DashboardLayout>

  const isProcessing = complaint.status === 'SUBMITTED' || complaint.status === 'AI_CLASSIFIED'

  return (
    <DashboardLayout>
      <div className="mb-4">
        <Link to="/citizen/complaints" className="text-sm text-primary hover:underline">← Back to My Complaints</Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-5 lg:col-span-2">
          {/* Header card */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-slate-400">{complaint.complaintCode}</p>
                <h1 className="mt-1 text-xl font-bold text-slate-900">{complaint.title}</h1>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <PriorityBadge priority={complaint.priority} />
                <StatusBadge status={complaint.status} />
              </div>
            </div>

            {/* SLA indicator */}
            <div className="mt-3">
              <SlaIndicator
                slaDeadline={complaint.slaDeadline}
                slaBreached={complaint.slaBreached}
                status={complaint.status}
              />
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Detail label="AI Category"    value={complaint.aiCategoryDisplayName || '—'} />
              <Detail label="Department"     value={complaint.departmentName || (isProcessing ? 'Auto-routing…' : 'Not assigned')} />
              <Detail label="Assigned Officer" value={complaint.assignedOfficerName || '—'} />
              <Detail label="Location"       value={complaint.location || '—'} />
              {complaint.ward && <Detail label="Ward" value={complaint.ward} />}
              <Detail label="Submitted On"   value={new Date(complaint.createdAt).toLocaleString()} />
              <Detail label="Last Updated"   value={new Date(complaint.updatedAt).toLocaleString()} />
            </dl>

            <div className="mt-4">
              <p className="text-sm font-medium text-slate-700">Description</p>
              <p className="mt-1 text-sm text-slate-600">{complaint.description}</p>
            </div>

            {complaint.imageUrl && (
              <div className="mt-4">
                <p className="text-sm font-medium text-slate-700">Submitted Image</p>
                <img src={complaint.imageUrl} alt="Complaint"
                  className="mt-2 max-h-72 rounded-md border border-slate-200 object-cover" />
              </div>
            )}

            {(complaint.status === 'RESOLVED' || complaint.status === 'CLOSED') && (
              <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-sm font-semibold text-emerald-800">✅ Resolution</p>
                {complaint.resolutionRemark && (
                  <p className="mt-1 text-sm text-emerald-700">{complaint.resolutionRemark}</p>
                )}
                {complaint.resolutionImageUrl && (
                  <img src={complaint.resolutionImageUrl} alt="Resolution"
                    className="mt-2 max-h-64 rounded-md border border-emerald-200 object-cover" />
                )}
              </div>
            )}
          </div>

          {/* AI Classification card */}
          <AiClassificationCard complaint={complaint} />

          {/* Escalation history */}
          {escalations.length > 0 && <EscalationTimeline escalations={escalations} />}
        </div>

        {/* Timeline column */}
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Status Timeline</h2>
            <ComplaintTimeline history={history} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

function Detail({ label, value }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase text-slate-400">{label}</dt>
      <dd className="mt-0.5 text-sm text-slate-700">{value}</dd>
    </div>
  )
}
