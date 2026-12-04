import React from 'react'
import { ItemCategoryCode } from '../../types'
import { CATEGORIES_CONFIG } from '../../data/mockData'
import { ShieldAlert, Laptop, Shirt, Book, Apple } from 'lucide-react'

export interface CategoryBadgeProps {
  categoryCode: ItemCategoryCode
  size?: 'sm' | 'md'
  showIcon?: boolean
  showLabel?: boolean
  className?: string
}

const categoryTones: Record<ItemCategoryCode, { bg: string; text: string; border: string; iconColor: string }> = {
  A: { bg: 'bg-warning/12', text: 'text-warning', border: 'border-warning/30', iconColor: 'text-warning' },
  B: { bg: 'bg-[var(--color-surface-2)]', text: 'text-[var(--color-neutral)]', border: 'border-[var(--color-line)]', iconColor: 'text-[var(--color-neutral)]' },
  C: { bg: 'bg-[var(--color-surface-2)]', text: 'text-[var(--color-neutral)]', border: 'border-[var(--color-line)]', iconColor: 'text-[var(--color-neutral)]' },
  D: { bg: 'bg-[var(--color-surface-2)]', text: 'text-[var(--color-neutral)]', border: 'border-[var(--color-line)]', iconColor: 'text-[var(--color-neutral)]' },
  E: { bg: 'bg-warning/12', text: 'text-warning', border: 'border-warning/30', iconColor: 'text-warning' },
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  categoryCode,
  size = 'md',
  showIcon = true,
  showLabel = true,
  className = '',
}) => {
  const config = CATEGORIES_CONFIG[categoryCode] || CATEGORIES_CONFIG.C
  const tone = categoryTones[categoryCode] ?? categoryTones.C

  const icons: Record<ItemCategoryCode, React.ReactNode> = {
    A: <ShieldAlert size={size === 'sm' ? 12 : 14} className={`${tone.iconColor} shrink-0`} />,
    B: <Laptop size={size === 'sm' ? 12 : 14} className={`${tone.iconColor} shrink-0`} />,
    C: <Shirt size={size === 'sm' ? 12 : 14} className={`${tone.iconColor} shrink-0`} />,
    D: <Book size={size === 'sm' ? 12 : 14} className={`${tone.iconColor} shrink-0`} />,
    E: <Apple size={size === 'sm' ? 12 : 14} className={`${tone.iconColor} shrink-0`} />,
  }

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1 rounded-md',
    md: 'text-xs px-2.5 py-1 gap-1.5 rounded-lg',
  }

  return (
    <span
      title={`${config.name} (${config.description})`}
      className={`inline-flex items-center font-medium border ${tone.bg} ${tone.text} ${tone.border} ${sizeClasses[size]} ${className}`}
    >
      {showIcon && icons[categoryCode]}
      <span className="font-bold tracking-wider">Cat {categoryCode}</span>
      {showLabel && (
        <span className="text-[var(--color-muted)] border-l border-[var(--color-line)] pl-1.5 ml-0.5 truncate max-w-[120px]">
          {config.name.split(' ')[0]}
        </span>
      )}
    </span>
  )
}

export default CategoryBadge
