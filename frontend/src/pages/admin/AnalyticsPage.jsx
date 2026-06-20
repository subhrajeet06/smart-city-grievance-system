import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/common/DashboardLayout'
import { analyticsApi } from '../../api'

export default function AnalyticsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    analyticsApi.getOverview()
      .then((res) => setData(res.data))
      .catch(() => setError('Failed to load analytics'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <DashboardLayout><p className="text-sm text-slate-500">Loading analytics…</p></DashboardLayout>
  if (error)   return <DashboardLayout><p className="text-sm text-red-600">{error}</p></DashboardLayout>

  const maxMonthly = Math.max(...(data.monthlyTrends || []).map((t) => t.count), 1)
  const maxWard    = Math.max(...Object.values(data.wardBreakdown || {}), 1)
  const maxCat     = Math.max(...Object.values(data.categoryBreakdown || {}), 1)

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
      <p className="text-sm text-slate-500">City-wide complaint insights powered by AI classification data</p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Monthly trend */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Monthly Complaint Trend (Last 12 Months)</h2>
          {data.monthlyTrends?.length === 0 ? (
            <p className="text-sm text-slate-400">No data yet.</p>
          ) : (
            <div className="flex items-end gap-2 h-40">
              {(data.monthlyTrends || []).map((t) => {
                const pct = (t.count / maxMonthly) * 100
                return (
                  <div key={t.month} className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-xs font-semibold text-slate-700">{t.count}</span>
                    <div className="w-full rounded-t bg-primary transition-all" style={{ height: `${pct}%`, minHeight: '4px' }} />
                    <span className="text-[9px] text-slate-400 rotate-45 origin-left mt-1 whitespace-nowrap">
                      {t.month}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Status breakdown */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Status Breakdown</h2>
          <div className="space-y-3">
            {Object.entries(data.statusBreakdown || {}).map(([status, count]) => {
              const total = Object.values(data.statusBreakdown).reduce((a, b) => a + b, 1)
              const pct = Math.round((count / total) * 100)
              const colorMap = {
                SUBMITTED: 'bg-slate-400', AI_CLASSIFIED: 'bg-purple-500',
                ASSIGNED: 'bg-blue-500', IN_PROGRESS: 'bg-amber-500',
                RESOLVED: 'bg-emerald-500', CLOSED: 'bg-gray-400',
              }
              return (
                <div key={status} className="flex items-center gap-3">
                  <span className="w-28 text-xs text-slate-600">{status.replace('_', ' ')}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-100">
                    <div className={`h-2.5 rounded-full ${colorMap[status] || 'bg-slate-400'}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-8 text-right text-xs font-semibold text-slate-700">{count}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Priority breakdown */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Priority Distribution</h2>
          <div className="space-y-3">
            {Object.entries(data.priorityBreakdown || {}).map(([priority, count]) => {
              const total = Object.values(data.priorityBreakdown).reduce((a, b) => a + b, 1)
              const pct = Math.round((count / total) * 100)
              const colorMap = { LOW: 'bg-emerald-400', MEDIUM: 'bg-amber-400', HIGH: 'bg-orange-500', CRITICAL: 'bg-red-600' }
              return (
                <div key={priority} className="flex items-center gap-3">
                  <span className="w-20 text-xs text-slate-600">{priority}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-100">
                    <div className={`h-2.5 rounded-full ${colorMap[priority] || 'bg-slate-400'}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-8 text-right text-xs font-semibold text-slate-700">{count}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* AI Category breakdown */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Issues by AI Category</h2>
          <div className="space-y-3">
            {Object.entries(data.categoryBreakdown || {})
              .sort(([, a], [, b]) => b - a)
              .map(([cat, count]) => {
                const pct = Math.round((count / maxCat) * 100)
                return (
                  <div key={cat} className="flex items-center gap-3">
                    <span className="w-44 truncate text-xs text-slate-600">
                      {cat.replace(/_/g, ' ').replace('AND', '&')}
                    </span>
                    <div className="flex-1 h-2.5 rounded-full bg-slate-100">
                      <div className="h-2.5 rounded-full bg-secondary" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-8 text-right text-xs font-semibold text-slate-700">{count}</span>
                  </div>
                )
              })}
          </div>
        </div>

        {/* Ward breakdown */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Top Wards by Complaint Count</h2>
          {Object.keys(data.wardBreakdown || {}).length === 0 ? (
            <p className="text-sm text-slate-400">No ward data yet. Ask citizens to include ward in complaints.</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(data.wardBreakdown || {}).slice(0, 10).map(([ward, count]) => {
                const pct = Math.round((count / maxWard) * 100)
                return (
                  <div key={ward} className="flex items-center gap-3">
                    <span className="w-36 truncate text-xs text-slate-600">{ward}</span>
                    <div className="flex-1 h-2.5 rounded-full bg-slate-100">
                      <div className="h-2.5 rounded-full bg-amber-500" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-8 text-right text-xs font-semibold text-slate-700">{count}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Dept performance */}
        {data.departmentPerformance?.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="mb-4 text-base font-semibold text-slate-900">Department Resolution Rates</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.departmentPerformance.map((d) => (
                <div key={d.departmentName} className="rounded-lg border border-slate-200 p-4">
                  <p className="text-sm font-semibold text-slate-800">{d.departmentName}</p>
                  <p className="text-xs text-slate-400">{d.resolvedComplaints} / {d.totalComplaints} resolved</p>
                  <div className="mt-2 h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${d.resolutionRate}%` }} />
                  </div>
                  <p className="mt-1 text-right text-sm font-bold text-emerald-600">{d.resolutionRate}%</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Avg resolution time */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
          <p className="text-sm font-medium text-emerald-600">Average Resolution Time</p>
          <p className="mt-2 text-5xl font-bold text-emerald-700">
            {data.avgResolutionHours ? `${Math.round(data.avgResolutionHours)}h` : '—'}
          </p>
          <p className="mt-1 text-xs text-emerald-500">Across all resolved & closed complaints</p>
        </div>
      </div>
    </DashboardLayout>
  )
}
