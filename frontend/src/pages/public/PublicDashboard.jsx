import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { publicApi } from '../../api'

export default function PublicDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    publicApi.getDashboard()
      .then((res) => setData(res.data))
      .catch(() => setError('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-surface">
      {/* Header */}
      <header className="bg-primary py-6 px-6 shadow-md">
        <div className="mx-auto max-w-5xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-primary font-bold text-lg">SC</div>
            <div>
              <h1 className="text-lg font-bold text-white">Smart City Grievance Portal</h1>
              <p className="text-xs text-blue-200">Transparency Dashboard — Public View</p>
            </div>
          </div>
          <Link to="/login" className="rounded-md border border-white/40 bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20">
            Login
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        {loading ? (
          <p className="text-center text-slate-500">Loading city-wide statistics…</p>
        ) : error ? (
          <p className="text-center text-red-600">{error}</p>
        ) : (
          <>
            {/* Stats grid */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              <StatBox label="Total Complaints"    value={data.totalComplaints}    color="blue" />
              <StatBox label="Pending"             value={data.pendingComplaints}  color="amber" />
              <StatBox label="In Progress"         value={data.inProgressComplaints} color="orange" />
              <StatBox label="Resolved"            value={data.resolvedComplaints} color="green" />
              <StatBox label="Closed"              value={data.closedComplaints}   color="gray" />
            </div>

            {/* Key metrics */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">Resolution Rate</p>
                <p className="mt-1 text-4xl font-bold text-emerald-600">{data.resolutionRatePercent}%</p>
                <div className="mt-3 h-2.5 rounded-full bg-slate-100">
                  <div className="h-2.5 rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${data.resolutionRatePercent}%` }} />
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">Average Resolution Time</p>
                <p className="mt-1 text-4xl font-bold text-primary">
                  {data.avgResolutionHours
                    ? `${Math.round(data.avgResolutionHours)}h`
                    : '—'}
                </p>
                <p className="mt-1 text-xs text-slate-400">Across all resolved complaints</p>
              </div>
            </div>

            {/* Department performance */}
            {data.departmentStats?.length > 0 && (
              <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-5 py-4">
                  <h2 className="text-base font-semibold text-slate-900">Department Performance</h2>
                </div>
                <div className="divide-y divide-slate-100">
                  {data.departmentStats.map((d) => (
                    <div key={d.departmentName} className="flex items-center gap-4 px-5 py-4">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-800">{d.departmentName}</p>
                        <p className="text-xs text-slate-400">
                          {d.resolvedComplaints} of {d.totalComplaints} resolved
                        </p>
                      </div>
                      <div className="w-32">
                        <div className="h-2 rounded-full bg-slate-100">
                          <div className="h-2 rounded-full bg-emerald-500"
                            style={{ width: `${d.resolutionRate}%` }} />
                        </div>
                        <p className="mt-1 text-right text-xs font-semibold text-emerald-600">
                          {d.resolutionRate}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Category breakdown */}
            {data.categoryBreakdown && Object.keys(data.categoryBreakdown).length > 0 && (
              <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-base font-semibold text-slate-900">Issues by AI Category</h2>
                <div className="space-y-3">
                  {Object.entries(data.categoryBreakdown)
                    .sort(([, a], [, b]) => b - a)
                    .map(([cat, count]) => {
                      const total = data.totalComplaints || 1
                      const pct = Math.round((count / total) * 100)
                      return (
                        <div key={cat} className="flex items-center gap-3">
                          <p className="w-48 truncate text-sm text-slate-600">
                            {cat.replace(/_/g, ' ').replace(/\bAND\b/, '&')}
                          </p>
                          <div className="flex-1 h-2 rounded-full bg-slate-100">
                            <div className="h-2 rounded-full bg-primary" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="w-12 text-right text-xs font-semibold text-slate-700">{count}</span>
                        </div>
                      )
                    })}
                </div>
              </div>
            )}

            <p className="mt-8 text-center text-xs text-slate-400">
              Data updated in real-time · Smart City Grievance Portal
            </p>
          </>
        )}
      </main>
    </div>
  )
}

function StatBox({ label, value, color }) {
  const colorMap = {
    blue:   'text-blue-700   bg-blue-50   border-blue-200',
    amber:  'text-amber-700  bg-amber-50  border-amber-200',
    orange: 'text-orange-700 bg-orange-50 border-orange-200',
    green:  'text-emerald-700 bg-emerald-50 border-emerald-200',
    gray:   'text-slate-600  bg-slate-50  border-slate-200',
  }
  return (
    <div className={`rounded-xl border p-5 shadow-sm ${colorMap[color] || colorMap.gray}`}>
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  )
}
