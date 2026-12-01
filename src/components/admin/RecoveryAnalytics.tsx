import React, { useState } from 'react'
import type { Item } from '../../types'
import { CAMPUS_LOCATIONS } from '../../data/locations'
import StatCard from '../common/StatCard'
import {
  TrendingUp,
  PackageCheck,
  Clock,
  ShieldCheck,
  Building2,
  Calendar,
  Layers,
  Award,
} from 'lucide-react'

export const RecoveryAnalytics: React.FC<{ items: Item[] }> = ({ items }) => {
  const [timeframe, setTimeframe] = useState('2026 Academic Year')
  const recoveryZones = CAMPUS_LOCATIONS
    .map((location) => ({
      name: location.name,
      group: location.group,
      count: items.filter((item) => item.locationId === location.id).length,
    }))
    .filter((zone) => zone.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  const monthlyTrend = [
    { month: 'Jun', reported: 45, reunited: 41, rate: 91 },
    { month: 'Jul', reported: 68, reunited: 63, rate: 92 },
    { month: 'Aug', reported: 82, reunited: 78, rate: 95 },
    { month: 'Sep', reported: 94, reunited: 89, rate: 94 },
    { month: 'Oct', reported: 110, reunited: 104, rate: 94.5 },
  ]

  return (
    <div className="p-6 sm:p-8 space-y-8 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-teal-400 uppercase">
            Chief Proctor Operational Telemetry
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-0.5">
            Recovery Analytics &amp; Incident Metrics
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            System performance trends, category recovery efficacy, and campus security zone telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 focus:outline-none focus:border-teal-500"
          >
            <option>2026 Academic Year</option>
            <option>Last 90 Days</option>
            <option>Fall Semester (Ongoing)</option>
          </select>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Campus Recovery Rate"
          value="94.2%"
          note="Industry leading benchmark"
          icon={TrendingUp}
          tone="teal"
        />
        <StatCard
          label="Total Belongings Reunited"
          value="428"
          note="₹14.2L estimated asset value"
          icon={PackageCheck}
          tone="emerald"
        />
        <StatCard
          label="Avg Resolution Turnaround"
          value="18.4 hrs"
          note="From report to handover"
          icon={Clock}
          tone="blue"
        />
        <StatCard
          label="Audit Integrity Index"
          value="100%"
          note="Zero disputed releases"
          icon={ShieldCheck}
          tone="purple"
        />
      </div>

      {/* Visual Chart: Monthly Reunited vs Reported */}
      <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Monthly Recovery Velocity (Reported vs. Reunited)
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Live intake velocity compared to successful claimant handovers
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-600" /> Total Reported
            </span>
            <span className="flex items-center gap-1.5 text-teal-400 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400" /> Reunited &amp; Handed Over
            </span>
          </div>
        </div>

        {/* Visual Bar Chart */}
        <div className="grid grid-cols-5 gap-4 pt-4 items-end h-56">
          {monthlyTrend.map((m) => (
            <div key={m.month} className="flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[11px] font-mono font-bold text-teal-400">{m.rate}%</span>
              <div className="w-full flex items-end justify-center gap-1.5 h-40">
                {/* Reported Bar */}
                <div
                  className="w-5 sm:w-8 bg-zinc-700/80 rounded-t-lg transition-all"
                  style={{ height: `${(m.reported / 120) * 100}%` }}
                  title={`${m.reported} Reported`}
                />
                {/* Reunited Bar */}
                <div
                  className="w-5 sm:w-8 bg-gradient-to-t from-teal-600 to-teal-400 rounded-t-lg shadow-lg shadow-teal-950/40 transition-all"
                  style={{ height: `${(m.reunited / 120) * 100}%` }}
                  title={`${m.reunited} Reunited`}
                />
              </div>
              <span className="font-mono text-xs font-bold text-zinc-400">{m.month}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Two-Column Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div>
              <h3 className="text-sm font-bold text-white">Category Intake Share &amp; Retention</h3>
              <p className="text-xs text-zinc-400 mt-0.5">Distribution across Categories A-E</p>
            </div>
            <Layers size={18} className="text-teal-400" />
          </div>

          <div className="space-y-3 pt-2">
            {[
              { label: 'Category B: Electronics & Gadgets', share: '42%', color: 'bg-indigo-500', recovery: '95%' },
              { label: 'Category A: High-Value & Sensitive', share: '28%', color: 'bg-rose-500', recovery: '98%' },
              { label: 'Category C: Standard Personal Items', share: '18%', color: 'bg-teal-500', recovery: '89%' },
              { label: 'Category D: Daily Essentials & Books', share: '8%', color: 'bg-amber-500', recovery: '92%' },
              { label: 'Category E: Perishables (24h Rules)', share: '4%', color: 'bg-purple-500', recovery: '80%' },
            ].map((cat) => (
              <div key={cat.label} className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/80 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-zinc-200">{cat.label}</span>
                  <span className="font-mono text-teal-400">{cat.share} of total</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-zinc-900 overflow-hidden">
                  <div
                    className={`h-full ${cat.color} rounded-full`}
                    style={{ width: cat.share }}
                  />
                </div>
                <span className="text-[10px] text-zinc-500 block">
                  Recovery Success: <strong className="text-zinc-300">{cat.recovery}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Hotspot Recovery Zones */}
        <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div>
              <h3 className="text-sm font-bold text-white">Campus Security Zone Triage Ranking</h3>
              <p className="text-xs text-zinc-400 mt-0.5">Active security collection checkpoints</p>
            </div>
            <Building2 size={18} className="text-teal-400" />
          </div>

          <div className="space-y-3 pt-2">
            {recoveryZones.map((z, index) => (
              <div
                key={z.name}
                className="p-3 rounded-xl bg-zinc-950 border border-zinc-800/80 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-teal-400 text-sm">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <strong className="text-zinc-200 block text-xs">{z.name}</strong>
                    <span className="text-[10px] text-zinc-500">{z.group}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-mono font-bold text-zinc-200 block">{z.count} Items</span>
                  <span className="text-[10px] font-mono text-emerald-400">{z.count >= 3 ? 'Optimal' : 'Active'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default RecoveryAnalytics
