import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import StatusBadge from '../../components/common/StatusBadge'
import PriorityBadge from '../../components/common/PriorityBadge'
import AiClassificationCard from '../../components/common/AiClassificationCard'
import SlaIndicator from '../../components/common/SlaIndicator'
import ComplaintTimeline from '../../components/common/ComplaintTimeline'
import EscalationTimeline from '../../components/common/EscalationTimeline'
import { complaintApi, officerApi, uploadApi } from '../../api'

const NEXT_STATUS = {
  ASSIGNED:    ['IN_PROGRESS', 'RESOLVED'],
  IN_PROGRESS: ['RESOLVED'],
}
const STATUS_LABELS = { IN_PROGRESS: 'In Progress', RESOLVED: 'Resolved' }

export default function OfficerComplaintDetails() {
  const { id } = useParams()
  const [complaint, setComplaint] = useState(null)
  const [history, setHistory] = useState([])
  const [escalations, setEscalations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selectedStatus, setSelectedStatus] = useState('')
  const [remarks, setRemarks] = useState('')
  const [resolutionImageFile, setResolutionImageFile] = useState(null)
  const [resolutionPreview, setResolutionPreview] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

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
      .catch(() => setError('Failed to load complaint'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => { loadData() }, [loadData])

  const handleStatusUpdate = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!selectedStatus) { setFormError('Please select a new status'); return }
    if (selectedStatus === 'RESOLVED') {
      if (!resolutionImageFile) { setFormError('Resolution image is required'); return }
      if (!remarks.trim()) { setFormError('Resolution remark is required'); return }
    }
    setSubmitting(true)
    try {
      let resolutionImageUrl = null
      if (resolutionImageFile) {
        const uploadRes = await uploadApi.uploadImage(resolutionImageFile)
        resolutionImageUrl = uploadRes.data.imageUrl
      }
      await officerApi.updateStatus(id, {
        status: selectedStatus,
        remarks: remarks.trim() || null,
        resolutionImageUrl,
      })
      setSelectedStatus(''); setRemarks('')
      setResolutionImageFile(null); setResolutionPreview(null)
      setLoading(true)
      loadData()
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update status')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <DashboardLayout><p className="text-sm text-slate-500">Loading…</p></DashboardLayout>
  if (error || !complaint) return <DashboardLayout><p className="text-sm text-red-600">{error || 'Not found'}</p></DashboardLayout>

  const availableStatuses = NEXT_STATUS[complaint.status] || []

  return (
    <DashboardLayout>
      <div className="mb-4">
        <Link to="/officer/complaints" className="text-sm text-primary hover:underline">← Back to Assigned Complaints</Link>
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
              <Detail label="Citizen"    value={complaint.userName} />
              <Detail label="Department" value={complaint.departmentName} />
              <Detail label="Location"   value={complaint.location || '—'} />
              {complaint.ward && <Detail label="Ward" value={complaint.ward} />}
              <Detail label="Submitted"  value={new Date(complaint.createdAt).toLocaleString()} />
              <Detail label="Updated"    value={new Date(complaint.updatedAt).toLocaleString()} />
            </dl>

            <p className="mt-4 text-sm font-medium text-slate-700">Description</p>
            <p className="mt-1 text-sm text-slate-600">{complaint.description}</p>

            {complaint.imageUrl && (
              <div className="mt-4">
                <p className="text-sm font-medium text-slate-700">Submitted Image</p>
                <img src={complaint.imageUrl} alt="Complaint" className="mt-2 max-h-72 rounded-md border border-slate-200 object-cover" />
              </div>
            )}
          </div>

          {/* AI card */}
          <AiClassificationCard complaint={complaint} />

          {/* Escalations */}
          {escalations.length > 0 && <EscalationTimeline escalations={escalations} />}

          {/* Update status form */}
          {availableStatuses.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">Update Status</h2>
              {formError && (
                <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {formError}
                </div>
              )}
              <form onSubmit={handleStatusUpdate} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">New Status</label>
                  <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary">
                    <option value="">Select status…</option>
                    {availableStatuses.map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Remarks {selectedStatus === 'RESOLVED' && <span className="text-red-500">*</span>}
                  </label>
                  <textarea rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Describe the work done or current progress…"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                {selectedStatus === 'RESOLVED' && (
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Resolution Image <span className="text-red-500">*</span>
                    </label>
                    <input type="file" accept="image/jpeg,image/jpg,image/png"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (!f) return
                        setResolutionImageFile(f)
                        setResolutionPreview(URL.createObjectURL(f))
                      }}
                      className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm
                        file:mr-3 file:rounded file:border-0 file:bg-primary-50 file:px-3 file:py-1
                        file:text-xs file:font-medium file:text-primary-700" />
                    {resolutionPreview && (
                      <img src={resolutionPreview} alt="Preview" className="mt-3 h-40 w-auto rounded-md border object-cover" />
                    )}
                  </div>
                )}
                <button type="submit" disabled={submitting}
                  className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-60">
                  {submitting ? 'Updating…' : 'Update Status'}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Sidebar */}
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
