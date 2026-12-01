import React from 'react'
import { motion } from 'motion/react'
import { Item } from '../../types'
import CategoryBadge from '../common/CategoryBadge'
import StatusBadge from '../common/StatusBadge'
import { MapPin, Clock, ArrowRight, ShieldCheck, Eye } from 'lucide-react'

export interface ItemCardProps {
  item: Item
  onViewDetails: (item: Item) => void
}

export const ItemCard: React.FC<ItemCardProps> = ({ item, onViewDetails }) => {
  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      onClick={() => onViewDetails(item)}
      className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/80 shadow-lg shadow-black/40 after:pointer-events-none after:absolute after:inset-0 after:rounded-2xl after:border after:border-white/20 after:opacity-0 after:transition-opacity after:duration-200 hover:after:opacity-100"
    >
      {/* Top Image Preview & Status Overlays */}
      <div className="relative h-44 w-full bg-zinc-950 overflow-hidden">
        {item.image ? (
          <img
            src={item.image}
            alt=""
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 bg-zinc-950/90 p-4 text-center">
            <span className="text-xs font-semibold">Campus Photo Safe Protected</span>
            <span className="text-[10px] text-zinc-700 mt-1">Image hidden for verification</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent opacity-90" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <CategoryBadge categoryCode={item.categoryCode} size="sm" />
          <StatusBadge status={item.status} />
        </div>

        {/* Item ID Tag */}
        <div className="absolute bottom-2.5 left-3 pointer-events-none">
          <span className="font-mono text-[10px] font-bold tracking-wider px-2 py-0.5 rounded bg-zinc-950/80 text-zinc-400 border border-zinc-800/80">
            {item.id}
          </span>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3 text-left">
        <div>
          <h3 className="text-sm font-bold text-white group-hover:text-teal-400 transition-colors line-clamp-1">
            {item.title}
          </h3>
          <p className="text-xs text-zinc-400 line-clamp-2 mt-1 font-normal leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Meta & Privacy Guaranteed Footprint */}
        <div className="pt-3 border-t border-zinc-800/80 space-y-2 text-xs">
          <div className="flex items-center gap-1.5 text-zinc-400">
            <MapPin size={13} className="text-zinc-500 shrink-0" />
            <span className="truncate">{item.location}</span>
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-500">
            <span className="flex items-center gap-1">
              <Clock size={12} className="text-zinc-600" />
              {item.date}
            </span>
            {/* Privacy Guard Notice (Pillar 3 requirement) */}
            <span
              className="inline-flex items-center gap-1 text-[10px] text-teal-400/90 font-medium"
              title="Reporter details protected by BMSCE Privacy Guard"
            >
              <ShieldCheck size={11} className="text-teal-400" />
              Privacy Guard
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <div className="w-full py-2 px-3 rounded-xl bg-zinc-800/80 group-hover:bg-teal-600 text-zinc-200 group-hover:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors">
            <Eye size={14} />
            <span>View Details</span>
            <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    </motion.article>
  )
}

export default ItemCard
