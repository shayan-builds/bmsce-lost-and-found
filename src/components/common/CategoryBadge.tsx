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

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  categoryCode,
  size = 'md',
  showIcon = true,
  showLabel = true,
  className = '',
}) => {
  const config = CATEGORIES_CONFIG[categoryCode] || CATEGORIES_CONFIG.C

  const icons: Record<ItemCategoryCode, React.ReactNode> = {
    A: <ShieldAlert size={size === 'sm' ? 12 : 14} className="text-rose-400 shrink-0" />,
    B: <Laptop size={size === 'sm' ? 12 : 14} className="text-indigo-400 shrink-0" />,
    C: <Shirt size={size === 'sm' ? 12 : 14} className="text-teal-400 shrink-0" />,
    D: <Book size={size === 'sm' ? 12 : 14} className="text-amber-400 shrink-0" />,
    E: <Apple size={size === 'sm' ? 12 : 14} className="text-purple-400 shrink-0" />,
  }

  const sizeClasses = {
    sm: 'text-[10px] px-2 py-0.5 gap-1 rounded-md',
    md: 'text-xs px-2.5 py-1 gap-1.5 rounded-lg',
  }

  return (
    <span
      title={`${config.name} (${config.description})`}
      className={`inline-flex items-center font-medium border ${config.badgeColor} ${sizeClasses[size]} ${className}`}
    >
      {showIcon && icons[categoryCode]}
      <span className="font-bold tracking-wider">Cat {categoryCode}</span>
      {showLabel && (
        <span className="text-zinc-400 border-l border-zinc-700/60 pl-1.5 ml-0.5 truncate max-w-[120px]">
          {config.name.split(' ')[0]}
        </span>
      )}
    </span>
  )
}

export default CategoryBadge
