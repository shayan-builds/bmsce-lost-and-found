import React from 'react'
import type { Item } from '../../types'
import { CAMPUS_LOCATIONS } from '../../data/locations'
import StatCard from '../common/StatCard'
import {
  PackageCheck,
  TrendingUp,
  Clock,
  ShieldCheck,
  Building2,
  PieChart,
  Award,
} from 'lucide-react'

export const StudentAnalytics: React.FC<{ items: Item[] }> = ({ items }) => {
  const categoryBreakdown = [
    { code: 'A', cat: 'Cat A: High-Value & Sensitive', pct: 98, color: 'bg-rose-500' },
    { code: 'B', cat: 'Cat B: Electronics & Gadgets', pct: 95, color: 'bg-indigo-500' },
    { code: 'C', cat: 'Cat C: Standard Personal Items', pct: 89, color: 'bg-teal-500' },
    { code: 'D', cat: 'Cat D: Daily Essentials & Books', pct: 92, color: 'bg-amber-500' },
    { code: 'E', cat: 'Cat E: Special Handling & Perishables', pct: 80, color: 'bg-purple-500' },
  ].map((category) => ({
    ...category,
    count: `${items.filter((item) => item.categoryCode === category.code).length} Items`,
  }))
  const recoveredItems = items.filter((item) => item.status === 'Claimed')
  const recoveryZones = CAMPUS_LOCATIONS
    .map((location) => {
      const count = recoveredItems.filter((item) => item.locationId === location.id).length
      return { zone: location.name, count, share: recoveredItems.length ? `${Math.round((count / recoveredItems.length) * 100)}%` : '0%' }
    })
    .filter((zone) => zone.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-900">
        <span className="text-[11px] font-bold tracking-widest text-teal-400 uppercase">
          Campus Recovery Analytics
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
          BMSCE Institutional Transparency &amp; Insights
        </h1>
        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
          Public metrics regarding campus recovery rates, security vault turnaround, and safe storage benchmarks.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Overall Recovery Rate"
          value="94.2%"
          note="+4.1% higher than 2025"
          icon={TrendingUp}
          tone="teal"
        />
        <StatCard
          label="Total Belongings Reunited"
          value="428"
          note="38 items this month"
          icon={PackageCheck}
          tone="emerald"
        />
        <StatCard
          label="Average Vault Turnaround"
          value="18 hrs"
          note="From report to handover"
          icon={Clock}
          tone="blue"
        />
        <StatCard
          label="Verified USN Match Rate"
          value="100%"
          note="Zero disputed claims"
          icon={ShieldCheck}
          tone="purple"
        />
      </div>

      {/* Charts & Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recovery Rate by Category */}
        <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div>
              <h3 className="text-sm font-bold text-white">Recovery Success by Category</h3>
              <p className="text-xs text-zinc-400 mt-0.5">High-value vs daily essentials distribution</p>
            </div>
            <span className="text-xs font-mono text-teal-400 font-bold">2026 Academic Year</span>
          </div>

          <div className="space-y-3 pt-2">
            {categoryBreakdown.map((item) => (
              <div key={item.cat} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-zinc-300">{item.cat}</span>
                  <span className="text-zinc-400 font-mono">{item.pct}% ({item.count})</span>
                </div>
                <div className="w-full h-2 rounded-full bg-zinc-950 overflow-hidden">
                  <div
                    className={`h-full ${item.color} rounded-full`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Campus Recovery Zones */}
        <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div>
              <h3 className="text-sm font-bold text-white">High-Volume Campus Recovery Zones</h3>
              <p className="text-xs text-zinc-400 mt-0.5">Locations with active intake desks</p>
            </div>
            <Building2 size={18} className="text-teal-400" />
          </div>

          <div className="space-y-3 pt-2">
            {recoveryZones.length === 0 ? (
              <p className="py-6 text-center text-xs text-zinc-500">
                No recovered items logged across campus zones yet.
              </p>
            ) : (
              recoveryZones.map((zone) => (
                <div
                  key={zone.zone}
                  className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/80 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-teal-400" />
                    <span className="font-semibold text-zinc-200">{zone.zone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-zinc-500 font-mono">{zone.count} Recovered</span>
                    <span className="px-2 py-0.5 rounded font-mono font-bold bg-teal-950 text-teal-300 border border-teal-500/30">
                      {zone.share}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default StudentAnalytics
