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
      bg: 'bg-success/10',
      text: 'text-success',
      dot: 'bg-success',
      border: 'border-success/30',
    },
    amber: {
      bg: 'bg-warning/10',
      text: 'text-warning',
      dot: 'bg-warning',
      border: 'border-warning/30',
    },
    red: {
      bg: 'bg-danger/10',
      text: 'text-danger',
      dot: 'bg-danger',
      border: 'border-danger/30',
    },
    blue: {
      bg: 'bg-primary-from/12',
      text: 'text-[#8FB0FF]',
      dot: 'bg-primary-from',
      border: 'border-primary-from/30',
    },
    purple: {
      bg: 'bg-primary-to/12',
      text: 'text-[#C4B0FF]',
      dot: 'bg-primary-to',
      border: 'border-primary-to/30',
    },
    emerald: {
      bg: 'bg-success/10',
      text: 'text-success',
      dot: 'bg-success',
      border: 'border-success/30',
    },
    neutral: {
      bg: 'bg-white/4',
      text: 'text-body',
      dot: 'bg-muted',
      border: 'border-line',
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
