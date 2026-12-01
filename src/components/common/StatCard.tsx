import React from 'react'
import { LucideIcon } from 'lucide-react'

export interface StatCardProps {
  label: string
  value: string | number
  note: string
  icon: LucideIcon
  tone?: 'navy' | 'teal' | 'amber' | 'blue' | 'purple' | 'emerald'
  onClick?: () => void
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  note,
  icon: Icon,
  tone = 'teal',
  onClick,
}) => {
  const toneClasses = {
    teal: 'bg-teal-950/40 border-teal-500/20 text-teal-400 group-hover:border-teal-500/40',
    amber: 'bg-amber-950/40 border-amber-500/20 text-amber-400 group-hover:border-amber-500/40',
    blue: 'bg-blue-950/40 border-blue-500/20 text-blue-400 group-hover:border-blue-500/40',
    navy: 'bg-indigo-950/40 border-indigo-500/20 text-indigo-400 group-hover:border-indigo-500/40',
    purple: 'bg-purple-950/40 border-purple-500/20 text-purple-400 group-hover:border-purple-500/40',
    emerald: 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400 group-hover:border-emerald-500/40',
  }

  return (
    <div
      onClick={onClick}
      className={`group relative bg-zinc-900/70 border border-zinc-800/80 rounded-2xl p-5 shadow-lg shadow-black/40 backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:border-zinc-700/80 flex items-start gap-4 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${toneClasses[tone]}`}>
        <Icon size={24} />
      </div>
      <div className="flex flex-col min-w-0 flex-1">
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider truncate">
          {label}
        </span>
        <span className="text-3xl font-extrabold text-white tracking-tight my-1">
          {value}
        </span>
        <span className="text-xs text-zinc-500 flex items-center gap-1 font-medium">
          {note}
        </span>
      </div>
    </div>
  )
}

export default StatCard
