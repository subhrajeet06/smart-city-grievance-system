import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../../components/common/DashboardLayout'
import StatusBadge from '../../components/common/StatusBadge'
import { officerApi } from '../../api'
import { categoryLabel, COMPLAINT_STATUSES, COMPLAINT_CATEGORIES } from '../../constants'

export default function AssignedComplaints() {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({ status: '', category: '' })

  const fetchComplaints = (activeFilters = filters) => {
    setLoading(true)
    const params = {}
    if (activeFilters.status) params.status = activeFilters.status
    if (activeFilters.category) params.category = activeFilters.category

    officerApi
      .getAssignedComplaints(params)
      .then((res) => setComplaints(res.data))
      .catch(() => setError('Failed to load complaints'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchComplaints()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleFilterChange = (e) => {
    const next = { ...filters, [e.target.name]: e.target.value }
    setFilters(next)
    fetchComplaints(next)
  }

  const sorted = [...complaints].sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt))

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-slate-900">Assigned Complaints</h1>

      <div className="mt-4 mb-4 flex flex-wrap gap-3">
        <select
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">All Statuses</option>
          {COMPLAINT_STATUSES.filter((s) => ['ASSIGNED', 'IN_PROGRESS', 'RESOLVED'].includes(s.value)).map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>

        <select
          name="category"
          value={filters.category}
          onChange={handleFilterChange}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="">All Categories</option>
          {COMPLAINT_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="px-5 py-6 text-sm text-slate-500">Loading...</p>
        ) : error ? (
          <p className="px-5 py-6 text-sm text-red-600">{error}</p>
        ) : sorted.length === 0 ? (
          <p className="px-5 py-6 text-sm text-slate-500">No complaints assigned to you yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Complaint ID</th>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Citizen</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sorted.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono text-xs text-slate-700">
                      <Link to={`/officer/complaints/${c.id}`} className="text-primary hover:underline">
                        {c.complaintCode}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-slate-800">{c.title}</td>
                    <td className="px-5 py-3 text-slate-600">{categoryLabel(c.category)}</td>
                    <td className="px-5 py-3 text-slate-600">{c.userName}</td>
                    <td className="px-5 py-3"><StatusBadge status={c.status} /></td>
                    <td className="px-5 py-3 text-slate-500">{new Date(c.updatedAt).toLocaleString()}</td>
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
