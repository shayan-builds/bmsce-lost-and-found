import React, { useEffect, useState } from 'react'
import type { User } from '../../types'
import { fetchRecoveryAnalytics, type AnalyticsFilters, type RecoveryAnalyticsData } from '../../lib/adminAuditAnalytics'
import StatCard from '../common/StatCard'
import { PackageSearch, PackageCheck, Clock, CheckCircle2, XCircle } from 'lucide-react'
import Button from '../common/Button'

export default function RecoveryAnalytics({ user }: { user: User }) {
  const [filters, setFilters] = useState<AnalyticsFilters>({ reportFrom: '', reportTo: '', handoverFrom: '', handoverTo: '', category: '' })
  const [data, setData] = useState<RecoveryAnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    fetchRecoveryAnalytics(user, filters).then((result) => {
      if (active) setData(result)
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Could not load analytics.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user, filters.reportFrom, filters.reportTo, filters.handoverFrom, filters.handoverTo, filters.category])

  const update = (key: keyof AnalyticsFilters, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }))

  const rateLabel = data?.recoveryRate === null || data?.recoveryRate === undefined
    ? 'N/A'
    : data.recoveryRate.toFixed(1) + '%'

  return (
    <section className="p-6 sm:p-8 space-y-6 text-left">
      <header className="pb-4 border-b border-zinc-800">
        <span className="text-[11px] font-bold tracking-widest text-teal-400 uppercase">Supabase-backed reporting</span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1">Recovery Analytics</h2>
        <p className="text-xs text-zinc-400 mt-1">Report decisions use verification_status; item lifecycle state remains separate. Successful handovers come only from persisted item.handed_over events.</p>
        <p className="text-xs text-zinc-500 mt-1">Report creation dates scope report and cohort measures. Handover event dates independently scope handover counts and trends, not the all-time cohort recovery rate.</p>
      </header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-3 bg-zinc-900 border border-zinc-800 rounded-2xl">
        <label className="text-xs text-zinc-400">Report creation from
          <input type="date" value={filters.reportFrom} onChange={(e) => update('reportFrom', e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200" />
        </label>
        <label className="text-xs text-zinc-400">Report creation to
          <input type="date" value={filters.reportTo} onChange={(e) => update('reportTo', e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200" />
        </label>
        <label className="text-xs text-zinc-400">Handover event from
          <input type="date" value={filters.handoverFrom} onChange={(e) => update('handoverFrom', e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200" />
        </label>
        <label className="text-xs text-zinc-400">Handover event to
          <input type="date" value={filters.handoverTo} onChange={(e) => update('handoverTo', e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200" />
        </label>
        <label className="text-xs text-zinc-400">Category
          <select value={filters.category} onChange={(e) => update('category', e.target.value)} className="mt-1 w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200">
            <option value="">All categories</option>
            {['A','B','C','D','E'].map((category) => <option key={category} value={category}>Category {category}</option>)}
          </select>
        </label>
      </div>
      {loading ? <p role="status" className="p-10 text-center text-zinc-400">Loading analytics...</p>
        : error ? <div className="p-8 text-center bg-zinc-900 border border-zinc-800 rounded-2xl"><p role="alert" className="text-rose-300 mb-3">{error}</p><Button variant="outline" size="sm" onClick={() => { setLoading(true); setError(null); fetchRecoveryAnalytics(user, filters).then(setData).catch((e: unknown) => setError(e instanceof Error ? e.message : 'Could not load analytics.')).finally(() => setLoading(false)) }}>Retry</Button></div>
        : data && <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Lost reports" value={data.lostReports} note="Distinct reports typed from submission events or current legacy status" icon={PackageSearch} tone="amber" />
            <StatCard label="Found reports" value={data.foundReports} note="Distinct reports typed from submission events or current legacy status" icon={PackageCheck} tone="teal" />
            <StatCard label="Pending reports" value={data.pendingReports} note="Distinct items with pending verification" icon={Clock} tone="blue" />
            <StatCard label="Pending claims" value={data.pendingClaims} note="Claims on reports in the selected report cohort" icon={Clock} tone="purple" />
            <StatCard label="Approved reports" value={data.approvedReports} note="Distinct report rows in the selected report cohort" icon={CheckCircle2} tone="teal" />
            <StatCard label="Rejected reports" value={data.rejectedReports} note="Distinct report rows" icon={XCircle} tone="amber" />
            <StatCard label="Approved claims" value={data.approvedClaims} note="Claims on reports in the selected report cohort; approval is not recovery" icon={CheckCircle2} tone="teal" />
            <StatCard label="Rejected claims" value={data.rejectedClaims} note="Claims on reports in the selected report cohort" icon={XCircle} tone="amber" />
            <StatCard label="Items handed over" value={data.recoveryCount} note="Distinct items with a persisted handover event in the selected event period" icon={PackageCheck} tone="emerald" />
            <StatCard label="All-time cohort recovery rate" value={rateLabel} note="Selected approved report cohort items with any persisted handover event, divided by approved items in that cohort" icon={CheckCircle2} tone="blue" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800">
              <h3 className="font-bold text-white">Approved reports by category</h3>
              <p className="text-xs text-zinc-500 mt-1">Distinct item rows in the selected report cohort.</p>
              {data.reportsByCategory.length ? <div className="mt-4 space-y-3">{data.reportsByCategory.map((row) => {
                const max = Math.max(...data.reportsByCategory.map((x) => x.count), 1)
                return <div key={row.category} className="text-xs"><div className="flex justify-between text-zinc-300"><span>Category {row.category}</span><span>{row.count}</span></div><div className="h-2 mt-1 bg-zinc-800 rounded"><div className="h-full bg-teal-500 rounded" style={{ width: `${(row.count / max) * 100}%` }} /></div></div>
              })}</div> : <p className="mt-5 text-sm text-zinc-500">No approved reports in this selection.</p>}
            </div>
            <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800">
              <h3 className="font-bold text-white">Report intake by month</h3>
              <p className="text-xs text-zinc-500 mt-1">All report rows grouped by report created_at in the selected report creation range, regardless of verification status.</p>
              {data.monthlyReports.length ? <div className="mt-4 space-y-2">{data.monthlyReports.map((row) => {
                const max = Math.max(...data.monthlyReports.map((x) => x.count), 1)
                return <div key={row.month} className="grid grid-cols-[5rem_1fr_2rem] gap-2 items-center text-xs"><span className="text-zinc-400">{row.month}</span><div className="h-2 bg-zinc-800 rounded"><div className="h-full bg-blue-500 rounded" style={{ width: `${(row.count / max) * 100}%` }} /></div><span className="text-zinc-300 text-right">{row.count}</span></div>
              })}</div> : <p className="mt-5 text-sm text-zinc-500">No reports in this creation date range.</p>}
            </div>
            <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800">
              <h3 className="font-bold text-white">Successful handovers by month</h3>
              <p className="text-xs text-zinc-500 mt-1">Grouped by occurred_at, the persisted handover event time.</p>
              {data.monthlyRecoveries.length ? <div className="mt-4 space-y-2">{data.monthlyRecoveries.map((row) => {
                const max = Math.max(...data.monthlyRecoveries.map((x) => x.count), 1)
                return <div key={row.month} className="grid grid-cols-[5rem_1fr_2rem] gap-2 items-center text-xs"><span className="text-zinc-400">{row.month}</span><div className="h-2 bg-zinc-800 rounded"><div className="h-full bg-teal-500 rounded" style={{ width: `${(row.count / max) * 100}%` }} /></div><span className="text-zinc-300 text-right">{row.count}</span></div>
              })}</div> : <p className="mt-5 text-sm text-zinc-500">No persisted handovers in this event period.</p>}
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-amber-950/30 border border-amber-700/40">
            <h3 className="font-bold text-amber-200">Historical coverage</h3>
            <p className="mt-1 text-xs text-amber-100/70">Recovery counts, trends, and cohort rates are incomplete for handovers before item.handed_over events began being recorded. The all-time recovery rate is the distinct approved report cohort items with at least one persisted handover event at any time, divided by all distinct approved report items in the selected report-created date range. The selected handover event date range filters counts and trends, but does not filter this all-time rate. Approved claims are excluded.</p>
          </div>
        </>}
    </section>
  )
}
