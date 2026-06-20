import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import StatusBadge from '../../components/common/StatusBadge'
import PriorityBadge from '../../components/common/PriorityBadge'
import AiClassificationCard from '../../components/common/AiClassificationCard'
import SlaIndicator from '../../components/common/SlaIndicator'
import ComplaintTimeline from '../../components/common/ComplaintTimeline'
import EscalationTimeline from '../../components/common/EscalationTimeline'
import { complaintApi, departmentApi, adminApi } from '../../api'

export default function AdminComplaintDetails() {
  const { id } = useParams()
  const [complaint, setComplaint] = useState(null)
  const [history, setHistory] = useState([])
  const [escalations, setEscalations] = useState([])
  const [departments, setDepartments] = useState([])
  const [officers, setOfficers] = useState([])
  const [selectedDepartment, setSelectedDepartment] = useState('')
  const [selectedOfficer, setSelectedOfficer] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [assignSuccess, setAssignSuccess] = useState('')

  const loadData = useCallback(() => {
    Promise.all([
      complaintApi.getById(id),
      complaintApi.getTracking(id),
      complaintApi.getEscalations(id),
      departmentApi.getAll(),
    ])
      .then(([cRes, hRes, eRes, dRes]) => {
        setComplaint(cRes.data)
        setHistory(hRes.data)
        setEscalations(eRes.data)
        setDepartments(dRes.data)
        if (cRes.data.departmentId) setSelectedDepartment(String(cRes.data.departmentId))
      })
      .catch(() => setError('Failed to load complaint'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => { loadData() }, [loadData])

  useEffect(() => {
    if (!selectedDepartment) { setOfficers([]); return }
    adminApi.getOfficers(selectedDepartment).then((res) => setOfficers(res.data)).catch(() => setOfficers([]))
  }, [selectedDepartment])

  const handleAssign = async (e) => {
    e.preventDefault()
    setFormError(''); setAssignSuccess('')
    if (!selectedDepartment || !selectedOfficer) {
      setFormError('Please select both a department and officer')
      return
    }
    setSubmitting(true)
    try {
      await adminApi.reassignComplaint({
        complaintId: complaint.id,
        departmentId: Number(selectedDepartment),
        officerId: Number(selectedOfficer),
      })
      setAssignSuccess('Complaint assigned successfully')
      setLoading(true)
      loadData()
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to assign complaint')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <DashboardLayout><p className="text-sm text-slate-500">Loading…</p></DashboardLayout>
  if (error || !complaint) return <DashboardLayout><p className="text-sm text-red-600">{error || 'Not found'}</p></DashboardLayout>

  return (
    <DashboardLayout>
      <div className="mb-4">
        <Link to="/admin/complaints" className="text-sm text-primary hover:underline">← Back to Complaints</Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Header */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs text-slate-400">{complaint.complaintCode}</p>
                <h1 className="mt-1 text-xl font-bold text-slate-900">{complaint.title}</h1>
              </div>
              <div className="flex flex-wrap gap-2">
                <PriorityBadge priority={complaint.priority} />
                <StatusBadge status={complaint.status} />
              </div>
            </div>

            <div className="mt-3">
              <SlaIndicator slaDeadline={complaint.slaDeadline} slaBreached={complaint.slaBreached} status={complaint.status} />
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-4">
              <Detail label="Citizen"          value={complaint.userName} />
              <Detail label="Department"       value={complaint.departmentName || 'Not assigned'} />
              <Detail label="Officer"          value={complaint.assignedOfficerName || '—'} />
              <Detail label="Escalation Level" value={`Level ${complaint.escalationLevel}`} />
              <Detail label="Location"         value={complaint.location || '—'} />
              {complaint.ward && <Detail label="Ward" value={complaint.ward} />}
              <Detail label="Submitted"        value={new Date(complaint.createdAt).toLocaleString()} />
            </dl>

            <p className="mt-4 text-sm font-medium text-slate-700">Description</p>
            <p className="mt-1 text-sm text-slate-600">{complaint.description}</p>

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
                {complaint.resolutionRemark && <p className="mt-1 text-sm text-emerald-700">{complaint.resolutionRemark}</p>}
                {complaint.resolutionImageUrl && (
                  <img src={complaint.resolutionImageUrl} alt="Resolution"
                    className="mt-2 max-h-64 rounded-md border border-emerald-200 object-cover" />
                )}
              </div>
            )}
          </div>

          {/* AI Classification */}
          <AiClassificationCard complaint={complaint} />

          {/* Escalation */}
          {escalations.length > 0 && <EscalationTimeline escalations={escalations} />}

          {/* Assignment form */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">
              {complaint.departmentName ? 'Reassign Complaint' : 'Assign Complaint'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Override the AI routing if needed. The AI auto-routed this to{' '}
              <strong>{complaint.departmentName || 'no department yet'}</strong>.
            </p>

            {formError && (
              <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</div>
            )}
            {assignSuccess && (
              <div className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{assignSuccess}</div>
            )}

            <form onSubmit={handleAssign} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Department</label>
                <select value={selectedDepartment}
                  onChange={(e) => { setSelectedDepartment(e.target.value); setSelectedOfficer('') }}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                  <option value="">Select department</option>
                  {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Officer</label>
                <select value={selectedOfficer} onChange={(e) => setSelectedOfficer(e.target.value)}
                  disabled={!selectedDepartment}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:bg-slate-50">
                  <option value="">Select officer</option>
                  {officers.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
                {selectedDepartment && officers.length === 0 && (
                  <p className="mt-1 text-xs text-slate-400">No officers in this department.</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <button type="submit" disabled={submitting}
                  className="rounded-md bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
                  {submitting ? 'Assigning…' : 'Assign / Reassign'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Timeline */}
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
