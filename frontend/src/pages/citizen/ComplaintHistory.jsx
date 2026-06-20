import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import StatusBadge from '../../components/common/StatusBadge'
import PriorityBadge from '../../components/common/PriorityBadge'
import { complaintApi } from '../../api'
import { categoryLabel, COMPLAINT_STATUSES, PRIORITIES } from '../../constants'

export default function ComplaintHistory() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({ status: '', priority: '' })

  const fetchComplaints = (activeFilters = filters) => {
    setLoading(true)
    const params = {}
    if (activeFilters.status) params.status = activeFilters.status
    if (activeFilters.priority) params.priority = activeFilters.priority
    complaintApi.getAll(params)
      .then((res) => setComplaints(res.data))
      .catch(() => setError('Failed to load complaints'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchComplaints() }, []) // eslint-disable-line

  const handleFilterChange = (e) => {
    const next = { ...filters, [e.target.name]: e.target.value }
    setFilters(next)
    fetchComplaints(next)
  }

  const sorted = [...complaints].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">My Complaints</h1>
        <Link to="/citizen/complaints/new"
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700">
          + New Complaint
        </Link>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <select name="status" value={filters.status} onChange={handleFilterChange} className={selectCls}>
          <option value="">All Statuses</option>
          {COMPLAINT_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <select name="priority" value={filters.priority} onChange={handleFilterChange} className={selectCls}>
          <option value="">All Priorities</option>
          {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? <p className="px-5 py-6 text-sm text-slate-500">Loading…</p>
         : error   ? <p className="px-5 py-6 text-sm text-red-600">{error}</p>
         : sorted.length === 0 ? <p className="px-5 py-6 text-sm text-slate-500">No complaints found.</p>
         : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Complaint ID</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">AI Category</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Priority</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sorted.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono text-xs text-slate-700">
                      <Link to={`/citizen/complaints/${c.id}`} className="text-primary hover:underline">
                        {c.complaintCode}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-slate-800">{c.title}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {c.aiCategoryDisplayName || (c.status === 'SUBMITTED' ? (
                        <span className="text-purple-500 text-xs">🤖 Processing…</span>
                      ) : '—')}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{c.departmentName || '—'}</td>
                    <td className="px-5 py-3"><PriorityBadge priority={c.priority} /></td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={c.status} />
                        {c.slaBreached && (
                          <span title="SLA Breached" className="text-xs text-red-600">⚠️</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-500">
                      {new Date(c.createdAt).toLocaleDateString()}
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

const selectCls = 'rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary'
