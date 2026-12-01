import React from 'react'
import { Item } from '../../types'
import { CATEGORIES_CONFIG } from '../../data/mockData'
import Modal from '../common/Modal'
import CategoryBadge from '../common/CategoryBadge'
import StatusBadge from '../common/StatusBadge'
import Button from '../common/Button'
import {
  MapPin,
  Clock,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Lock,
  Box,
  CheckCircle2,
  Share2,
} from 'lucide-react'

export interface ItemDetailModalProps {
  item: Item | null
  isOpen: boolean
  onClose: () => void
  onClaimItem: (item: Item) => void
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  isOpen,
  onClose,
  onClaimItem,
}) => {
  if (!item) return null

  const catConfig = CATEGORIES_CONFIG[item.categoryCode] || CATEGORIES_CONFIG.C

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <span>{item.title}</span>
          <CategoryBadge categoryCode={item.categoryCode} size="sm" />
        </div>
      }
      subtitle={`Campus Report Ref: ${item.id} · Logged ${item.date}`}
      maxWidth="2xl"
    >
      <div className="space-y-6 text-left">
        {/* Photo Display */}
        {item.image && (
          <div className="relative h-64 w-full rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800">
            <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
            <div className="absolute top-3 right-3">
              <StatusBadge status={item.status} />
            </div>
            {item.vaultLocation && (
              <div className="absolute bottom-3 left-3 bg-zinc-950/90 border border-zinc-800 px-3 py-1.5 rounded-xl text-xs text-zinc-300 flex items-center gap-2 backdrop-blur-md">
                <Lock size={13} className="text-teal-400" />
                <span>Vault Location: {item.vaultLocation.vaultId} ({item.vaultLocation.shelf})</span>
              </div>
            )}
          </div>
        )}

        {/* Category Specific Warning or Disclaimer (Pillar 2 Requirement) */}
        {catConfig.warning && (
          <div className="p-4 rounded-xl bg-amber-950/50 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-3">
            <ShieldAlert size={18} className="text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-semibold text-amber-300">
                Category {catConfig.code} Protocol ({catConfig.name})
              </strong>
              <p className="mt-0.5 text-amber-300/90 leading-relaxed">{catConfig.warning}</p>
            </div>
          </div>
        )}

        {catConfig.disclaimer && (
          <div className="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/30 text-purple-200 text-xs flex items-start gap-2.5">
            <AlertTriangle size={16} className="text-purple-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{catConfig.disclaimer}</p>
          </div>
        )}

        {/* Item Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
          <div>
            <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
              Found / Lost Location
            </span>
            <p className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5 mt-1">
              <MapPin size={13} className="text-teal-400 shrink-0" />
              {item.location}
            </p>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
              Reported Time
            </span>
            <p className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5 mt-1">
              <Clock size={13} className="text-teal-400 shrink-0" />
              {item.date}
            </p>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
              Item Category
            </span>
            <p className="text-xs font-semibold text-zinc-200 mt-1">
              {catConfig.name} ({catConfig.shortLabel})
            </p>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
              Current Claims Status
            </span>
            <p className="text-xs font-semibold text-zinc-200 mt-1">
              {item.claimCount} active verification claim{item.claimCount === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        {/* Description */}
        <div>
          <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
            Reported Description
          </h4>
          <p className="text-sm text-zinc-300 leading-relaxed bg-zinc-900/40 p-4 rounded-xl border border-zinc-800/60">
            {item.description}
          </p>
        </div>

        {/* Privacy Guard Notice (Pillar 3 requirement) */}
        <div className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 text-xs text-zinc-400 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-teal-400 shrink-0" />
            <span>
              <strong>BMSCE Privacy Guard:</strong> Owner personal phone, USN, and student identity are strictly masked.
            </span>
          </div>
          <span className="text-[10px] text-teal-400 font-mono shrink-0">@bmsce.ac.in Encrypted</span>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-zinc-800 flex items-center justify-between gap-3">
          <Button variant="ghost" onClick={onClose} size="md">
            Close
          </Button>

          <Button
            variant="primary"
            icon={CheckCircle2}
            size="md"
            onClick={() => {
              onClose()
              onClaimItem(item)
            }}
          >
            Claim This Item
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default ItemDetailModal
