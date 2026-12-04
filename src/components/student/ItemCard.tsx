import React from 'react'
import { Item } from '../../types'
import CategoryBadge from '../common/CategoryBadge'
import StatusBadge from '../common/StatusBadge'
import { MapPin, Clock, ShieldCheck, Eye, ArrowRight, Image as ImageIcon } from 'lucide-react'

export interface ItemCardProps {
  item: Item
  onViewDetails: (item: Item) => void
}

export const ItemCard: React.FC<ItemCardProps> = ({ item, onViewDetails }) => {
  const [imageError, setImageError] = React.useState(false)
  const hasImage = Boolean(item.image) && !imageError

  const handleImageError = () => {
    setImageError(true)
  }

  return (
    <article
      className="group relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] transition-all duration-200 ease-out hover:-translate-y-[2px] hover:shadow-[var(--shadow-md)] hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-[2px] focus-visible:ring-offset-[var(--color-surface)]"
    >
      {/* Top Image Preview & Status Overlays */}
      <div className="relative h-48 w-full overflow-hidden rounded-t-[calc(var(--radius-lg)-1px)]">
        {hasImage ? (
          <img
            src={item.image}
            alt=""
            onError={handleImageError}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300 ease-out"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-center bg-[var(--color-surface-2)]">
            <ImageIcon size={24} className="mx-auto text-[var(--color-text-muted)] mb-2" />
            <span className="text-[10px] font-semibold text-[var(--color-text-muted)] tracking-wider uppercase">
              No image available
            </span>
          </div>
        )}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <CategoryBadge categoryCode={item.categoryCode} size="sm" showLabel={false} />
          <StatusBadge status={item.status} className="pointer-events-auto" />
        </div>

        {/* Item ID Tag */}
        <div className="absolute bottom-3 left-3 pointer-events-none">
          <span className="font-mono text-[10px] font-bold tracking-wider px-2 py-0.5 rounded bg-[var(--color-surface-2)]/80 text-[var(--color-text-muted)] border border-[var(--border)]">
            {item.id}
          </span>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-3 text-left">
        <div>
          <h3 className="text-sm font-bold text-[var(--color-text-primary)] group-hover:text-teal-400 transition-colors line-clamp-1">
            {item.title}
          </h3>
          {item.description && (
            <p className="text-xs text-[var(--color-text-muted)] line-clamp-2 mt-1.5 font-normal leading-relaxed">
              {item.description}
            </p>
          )}
        </div>

        {/* Meta */}
        <div className="pt-3 border-t border-[var(--border)] space-y-2 text-xs">
          <div className="flex items-center gap-1.5 text-[var(--color-text-muted)]">
            <MapPin size={13} className="shrink-0 text-[var(--color-text-muted)]" />
            <span className="truncate">{item.location}</span>
          </div>

          <div className="flex items-center justify-between text-[10px] text-[var(--color-text-muted)]">
            <span className="flex items-center gap-1">
              <Clock size={12} className="text-[var(--color-text-muted)]" />
              {item.date}
            </span>
            <span
              className="inline-flex items-center gap-1 text-teal-400/90 font-medium"
              title="Reporter details protected by BMSCE Privacy Guard"
            >
              <ShieldCheck size={11} className="text-teal-400" />
              Privacy Guard
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-1 mt-1">
          <button
            type="button"
            onClick={() => onViewDetails(item)}
            className="w-full py-2 px-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] text-xs font-semibold flex items-center justify-center gap-2 transition-colors hover:bg-teal-600 hover:text-white hover:border-teal-600 focus-visible:outline-none focus-visible:ring-[2px] focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-[2px] focus-visible:ring-offset-[var(--color-surface)]"
          >
            <Eye size={14} />
            <span>View Details</span>
            <ArrowRight size={13} className="transition-transform" />
          </button>
        </div>
      </div>
    </article>
  )
}

export default ItemCard
