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
    teal: 'bg-accent/10 border-accent/20 text-accent group-hover:border-accent/40',
    amber: 'bg-warning/10 border-warning/20 text-warning group-hover:border-warning/40',
    blue: 'bg-info/10 border-info/20 text-info group-hover:border-info/40',
    navy: 'bg-[var(--color-surface-2)] border-[var(--color-line)] text-neutral group-hover:border-[var(--color-line-strong)]',
    purple: 'bg-info/10 border-info/20 text-info group-hover:border-info/40',
    emerald: 'bg-accent/10 border-accent/20 text-accent group-hover:border-accent/40',
  }

  return (
    <div
      onClick={onClick}
      className={`group relative bg-[var(--color-surface)] border border-[var(--color-line)] rounded-[var(--radius-card)] p-5 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:border-[var(--color-line-strong)] flex items-start gap-4 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className={`w-12 h-12 rounded-[var(--radius-control)] border flex items-center justify-center shrink-0 transition-colors ${toneClasses[tone]}`}>
        <Icon size={24} />
      </div>
      <div className="flex flex-col min-w-0 flex-1">
        <span className="text-xs font-semibold text-[var(--color-muted)] uppercase tracking-wider truncate">
          {label}
        </span>
        <span className={`text-3xl font-extrabold text-[var(--color-heading)] tracking-tight my-1 tabular-nums`}>
          {value == null ? '--' : value}
        </span>
        <span className="text-xs text-[var(--color-muted)] flex items-center gap-1 font-medium">
          {note}
        </span>
      </div>
    </div>
  )
}

export default StatCard
