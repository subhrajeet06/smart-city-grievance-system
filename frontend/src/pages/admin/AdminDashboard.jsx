import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import StatCard from '../../components/common/StatCard'
import StatusBadge from '../../components/common/StatusBadge'
import PriorityBadge from '../../components/common/PriorityBadge'
import { adminApi, complaintApi } from '../../api'
import { useAuth } from '../../context/AuthContext'

export default function AdminDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([adminApi.getStatistics(), complaintApi.getAll()])
      .then(([statsRes, complaintsRes]) => {
        setStats(statsRes.data)
        const sorted = [...complaintsRes.data]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 8)
        setRecent(sorted)
      })
      .catch(() => setError('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.name}</h1>
      <p className="text-sm text-slate-500">City-wide complaint overview</p>

      {loading ? <p className="mt-6 text-sm text-slate-500">Loading…</p>
       : error   ? <p className="mt-6 text-sm text-red-600">{error}</p>
       : (
        <>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            <StatCard label="Total"      value={stats.total}      icon="📋" color="primary" />
            <StatCard label="Pending"    value={stats.pending}    icon="🤖" color="slate" />
            <StatCard label="Assigned"   value={stats.assigned}   icon="📌" color="secondary" />
            <StatCard label="In Progress" value={stats.inProgress} icon="🔧" color="amber" />
            <StatCard label="Resolved"   value={stats.resolved}   icon="✅" color="emerald" />
            <StatCard label="Closed"     value={stats.closed}     icon="🔒" color="slate" />
            <StatCard label="Critical"   value={stats.critical}   icon="🔴" color="primary" />
            <StatCard label="High"       value={stats.high}       icon="🟠" color="amber" />
          </div>

          <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-slate-900">Recent Complaints</h2>
              <div className="flex gap-4">
                <Link to="/admin/analytics" className="text-sm font-medium text-secondary hover:underline">Analytics →</Link>
                <Link to="/admin/complaints" className="text-sm font-medium text-primary hover:underline">View all →</Link>
              </div>
            </div>
            {recent.length === 0 ? <p className="px-5 py-6 text-sm text-slate-500">No complaints yet.</p> : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">AI Category</th>
                      <th className="px-4 py-3">Priority</th>
                      <th className="px-4 py-3">Citizen</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recent.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono text-xs">
                          <Link to={`/admin/complaints/${c.id}`} className="text-primary hover:underline">
                            {c.complaintCode}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-slate-800 max-w-[160px] truncate">{c.title}</td>
                        <td className="px-4 py-3 text-xs text-slate-600">{c.aiCategoryDisplayName || '—'}</td>
                        <td className="px-4 py-3"><PriorityBadge priority={c.priority} /></td>
                        <td className="px-4 py-3 text-slate-600">{c.userName}</td>
                        <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                        <td className="px-4 py-3 text-slate-500">{new Date(c.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </DashboardLayout>
  )
}
