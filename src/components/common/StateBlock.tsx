import React, { ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'

export type StateBlockVariant = 'loading' | 'empty' | 'error'

export interface StateBlockProps {
  variant: StateBlockVariant
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

const variantConfig: Record<StateBlockVariant, { border: string; bg: string; icon: React.ReactNode; titleColor: string; descColor: string }> = {
  loading: {
    border: 'border-[var(--color-line)]',
    bg: 'bg-[var(--color-surface-2)]/40',
    icon: <div className="h-12 w-12 rounded-full bg-[var(--color-surface-2)] animate-pulse" />,
    titleColor: 'text-[var(--color-heading)]',
    descColor: 'text-[var(--color-muted)]',
  },
  empty: {
    border: 'border-[var(--color-line)]',
    bg: 'bg-[var(--color-surface-2)]/40',
    icon: <div className="h-12 w-12 rounded-full bg-[var(--color-surface-2)]" />,
    titleColor: 'text-[var(--color-heading)]',
    descColor: 'text-[var(--color-muted)]',
  },
  error: {
    border: 'border-danger/30',
    bg: 'bg-danger/10',
    icon: <AlertTriangle size={22} className="text-danger" />,
    titleColor: 'text-[var(--color-heading)]',
    descColor: 'text-danger/85',
  },
}

export const StateBlock: React.FC<StateBlockProps> = ({ variant, title, description, action, className = '' }) => {
  const config = variantConfig[variant]

  return (
    <div className={`flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] p-8 py-16 text-center ${config.border} ${config.bg} ${className}`}>
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full">{config.icon}</div>
      <h3 className={`text-base font-bold ${config.titleColor}`}>{title}</h3>
      {description && <p className={`mx-auto max-w-md text-xs ${config.descColor} leading-relaxed`}>{description}</p>}
      {action && <div className="flex justify-center pt-1">{action}</div>}
    </div>
  )
}

export default StateBlock
