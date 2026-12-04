import React, { ReactNode } from 'react'

export type BadgeTone = 'teal' | 'amber' | 'red' | 'blue' | 'purple' | 'neutral' | 'emerald'

export interface BadgeProps {
  children: ReactNode
  tone?: BadgeTone
  dot?: boolean
  className?: string
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  tone = 'neutral',
  dot = true,
  className = '',
}) => {
  const toneMap: Record<BadgeTone, { bg: string; text: string; dot: string; border: string }> = {
    teal: {
      bg: 'bg-accent/12',
      text: 'text-accent',
      dot: 'bg-accent',
      border: 'border-accent/30',
    },
    amber: {
      bg: 'bg-warning/12',
      text: 'text-warning',
      dot: 'bg-warning',
      border: 'border-warning/30',
    },
    red: {
      bg: 'bg-danger/12',
      text: 'text-danger',
      dot: 'bg-danger',
      border: 'border-danger/30',
    },
    blue: {
      bg: 'bg-info/12',
      text: 'text-info',
      dot: 'bg-info',
      border: 'border-info/30',
    },
    purple: {
      bg: 'bg-info/12',
      text: 'text-info',
      dot: 'bg-info',
      border: 'border-info/30',
    },
    emerald: {
      bg: 'bg-accent/12',
      text: 'text-accent',
      dot: 'bg-accent',
      border: 'border-accent/30',
    },
    neutral: {
      bg: 'bg-[var(--color-surface-2)]',
      text: 'text-[var(--color-neutral)]',
      dot: 'bg-[var(--color-muted)]',
      border: 'border-[var(--color-line)]',
    },
  }

  const current = toneMap[tone] || toneMap.neutral

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${current.bg} ${current.text} ${current.border} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} aria-hidden="true" />}
      {children}
    </span>
  )
}

export default Badge
