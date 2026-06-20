import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import StatCard from '../../components/common/StatCard'
import StatusBadge from '../../components/common/StatusBadge'
import PriorityBadge from '../../components/common/PriorityBadge'
import SlaIndicator from '../../components/common/SlaIndicator'
import { officerApi } from '../../api'
import { useAuth } from '../../context/AuthContext'

export default function OfficerDashboard() {
  const { user } = useAuth()
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    officerApi.getAssignedComplaints()
      .then((res) => setComplaints(res.data))
      .finally(() => setLoading(false))
  }, [])

  const stats = {
    total:     complaints.length,
    assigned:  complaints.filter((c) => c.status === 'ASSIGNED').length,
    inProg:    complaints.filter((c) => c.status === 'IN_PROGRESS').length,
    resolved:  complaints.filter((c) => c.status === 'RESOLVED').length,
    critical:  complaints.filter((c) => c.priority === 'CRITICAL').length,
    slaBreached: complaints.filter((c) => c.slaBreached).length,
  }

  const pending = complaints
    .filter((c) => c.status !== 'RESOLVED' && c.status !== 'CLOSED')
    .sort((a, b) => {
      // Critical first, then by SLA deadline
      const priorityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 }
      if (priorityOrder[a.priority] !== priorityOrder[b.priority])
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      return new Date(a.slaDeadline || 0) - new Date(b.slaDeadline || 0)
    })
    .slice(0, 8)

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
      <p className="text-sm text-slate-500">Assigned complaints overview</p>

      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Total"       value={stats.total}       icon="📋" color="primary" />
        <StatCard label="Assigned"    value={stats.assigned}    icon="🆕" color="slate" />
        <StatCard label="In Progress" value={stats.inProg}      icon="🔧" color="amber" />
        <StatCard label="Resolved"    value={stats.resolved}    icon="✅" color="emerald" />
        <StatCard label="Critical"    value={stats.critical}    icon="🔴" color="primary" />
        <StatCard label="SLA Breach"  value={stats.slaBreached} icon="⚠️" color="amber" />
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Needs Attention (by Priority)</h2>
          <Link to="/officer/complaints" className="text-sm text-primary hover:underline">View all</Link>
        </div>
        {loading ? <p className="px-5 py-6 text-sm text-slate-500">Loading…</p>
         : pending.length === 0 ? <p className="px-5 py-6 text-sm text-slate-500">No pending complaints. Great work!</p>
         : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">AI Category</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pending.map((c) => (
                  <tr key={c.id} className={`hover:bg-slate-50 ${c.priority === 'CRITICAL' ? 'bg-red-50' : ''}`}>
                    <td className="px-5 py-3 font-mono text-xs">
                      <Link to={`/officer/complaints/${c.id}`} className="text-primary hover:underline">
                        {c.complaintCode}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-slate-800">{c.title}</td>
                    <td className="px-5 py-3 text-slate-600 text-xs">{c.aiCategoryDisplayName || '—'}</td>
                    <td className="px-5 py-3"><PriorityBadge priority={c.priority} /></td>
                    <td className="px-5 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-5 py-3">
                      <SlaIndicator slaDeadline={c.slaDeadline} slaBreached={c.slaBreached} status={c.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
