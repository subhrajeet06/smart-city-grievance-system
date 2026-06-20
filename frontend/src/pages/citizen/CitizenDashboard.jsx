import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import StatCard from '../../components/common/StatCard'
import StatusBadge from '../../components/common/StatusBadge'
import PriorityBadge from '../../components/common/PriorityBadge'
import { complaintApi } from '../../api'
import { useAuth } from '../../context/AuthContext'

export default function CitizenDashboard() {
  const { user } = useAuth()
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true
    complaintApi.getAll()
      .then((res) => { if (mounted) setComplaints(res.data) })
      .catch(() => setError('Failed to load complaints'))
      .finally(() => mounted && setLoading(false))
    return () => { mounted = false }
  }, [])

  const stats = {
    total:      complaints.length,
    pending:    complaints.filter((c) => ['SUBMITTED','AI_CLASSIFIED'].includes(c.status)).length,
    inProgress: complaints.filter((c) => ['ASSIGNED','IN_PROGRESS'].includes(c.status)).length,
    resolved:   complaints.filter((c) => ['RESOLVED','CLOSED'].includes(c.status)).length,
  }

  const recent = [...complaints]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  return (
    <DashboardLayout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
          <p className="text-sm text-slate-500">Overview of your complaints</p>
        </div>
        <Link to="/citizen/complaints/new"
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700">
          + New Complaint
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Complaints" value={stats.total}      icon="📋" color="primary" />
        <StatCard label="Pending / AI"     value={stats.pending}    icon="🤖" color="slate" />
        <StatCard label="In Progress"      value={stats.inProgress} icon="🔧" color="amber" />
        <StatCard label="Resolved"         value={stats.resolved}   icon="✅" color="emerald" />
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Recent Complaints</h2>
          <Link to="/citizen/complaints" className="text-sm text-primary hover:underline">View all</Link>
        </div>
        {loading ? <p className="px-5 py-6 text-sm text-slate-500">Loading…</p>
         : error   ? <p className="px-5 py-6 text-sm text-red-600">{error}</p>
         : recent.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">
            No complaints yet.{' '}
            <Link to="/citizen/complaints/new" className="font-medium text-primary hover:underline">
              Submit one now
            </Link>.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Complaint ID</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">AI Category</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono text-xs">
                      <Link to={`/citizen/complaints/${c.id}`} className="text-primary hover:underline">
                        {c.complaintCode}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-slate-800">{c.title}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {c.aiCategoryDisplayName || <span className="text-purple-400 text-xs">🤖 Processing…</span>}
                    </td>
                    <td className="px-5 py-3"><PriorityBadge priority={c.priority} /></td>
                    <td className="px-5 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-5 py-3 text-slate-500">{new Date(c.createdAt).toLocaleDateString()}</td>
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
