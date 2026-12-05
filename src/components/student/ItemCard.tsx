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
      className="group relative flex flex-col justify-between overflow-hidden rounded-card border border-line bg-surface shadow-card transition-all duration-200 ease-out hover:-translate-y-[2px] hover:shadow-raised hover:border-line-strong focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-fg/45 focus-visible:ring-offset-[2px] focus-visible:ring-offset-surface"
    >
      {/* Top Image Preview & Status Overlays */}
      <div className="relative h-48 w-full overflow-hidden rounded-t-[calc(var(--radius-card)-1px)]">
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
          <div className="w-full h-full flex flex-col items-center justify-center text-center bg-surface-2">
            <ImageIcon size={24} className="mx-auto text-muted mb-2" />
            <span className="text-[10px] font-semibold text-muted tracking-wider uppercase">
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
          <span className="font-mono text-[10px] font-bold tracking-wider px-2 py-0.5 rounded bg-surface-2/80 text-muted border border-line">
            {item.id}
          </span>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-3 text-left">
        <div>
          <h3 className="text-sm font-bold text-heading group-hover:text-accent-fg transition-colors line-clamp-1">
            {item.title}
          </h3>
          {item.description && (
            <p className="text-xs text-muted line-clamp-2 mt-1.5 font-normal leading-relaxed">
              {item.description}
            </p>
          )}
        </div>

        {/* Meta */}
        <div className="pt-3 border-t border-line space-y-2 text-xs">
          <div className="flex items-center gap-1.5 text-muted">
            <MapPin size={13} className="shrink-0 text-muted" />
            <span className="truncate">{item.location}</span>
          </div>

          <div className="flex items-center justify-between text-[10px] text-muted">
            <span className="flex items-center gap-1">
              <Clock size={12} className="text-muted" />
              {item.date}
            </span>
            <span
              className="inline-flex items-center gap-1 text-accent-fg/90 font-medium"
              title="Reporter details protected by BMSCE Privacy Guard"
            >
              <ShieldCheck size={11} className="text-accent-fg" />
              Privacy Guard
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-1 mt-1">
          <button
            type="button"
            onClick={() => onViewDetails(item)}
            className="w-full py-2 px-3 rounded-control border border-line bg-surface-2 text-body text-xs font-semibold flex items-center justify-center gap-2 transition-colors hover:bg-accent hover:text-accent-ink hover:border-accent-fg focus-visible:outline-none focus-visible:ring-[2px] focus-visible:ring-accent-fg/45 focus-visible:ring-offset-[2px] focus-visible:ring-offset-surface"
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
