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
    teal: 'bg-accent/10 border-accent-fg/20 text-accent-fg group-hover:border-accent-fg/40',
    amber: 'bg-warning/10 border-warning/20 text-warning group-hover:border-warning/40',
    blue: 'bg-info/10 border-info/20 text-info group-hover:border-info/40',
    navy: 'bg-surface-2 border-line text-neutral group-hover:border-line-strong',
    purple: 'bg-info/10 border-info/20 text-info group-hover:border-info/40',
    emerald: 'bg-accent/10 border-accent-fg/20 text-accent-fg group-hover:border-accent-fg/40',
  }

  return (
    <div
      onClick={onClick}
      className={`group relative bg-surface border border-line rounded-card p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-line-strong flex items-start gap-4 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className={`w-12 h-12 rounded-control border flex items-center justify-center shrink-0 transition-colors ${toneClasses[tone]}`}>
        <Icon size={24} />
      </div>
      <div className="flex flex-col min-w-0 flex-1">
        <span className="text-xs font-semibold text-muted uppercase tracking-wider truncate">
          {label}
        </span>
        <span className={`text-3xl font-extrabold text-heading tracking-tight my-1 tabular-nums`}>
          {value == null ? '--' : value}
        </span>
        <span className="text-xs text-muted flex items-center gap-1 font-medium">
          {note}
        </span>
      </div>
    </div>
  )
}

export default StatCard
