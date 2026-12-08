import React, { useState } from "react"
import { Item } from "../../types"
import { CATEGORIES_CONFIG } from "../../data/mockData"
import Modal from "../common/Modal"
import CategoryBadge from "../common/CategoryBadge"
import StatusBadge from "../common/StatusBadge"
import Button from "../common/Button"
import {
  MapPin,
  Clock,
  ShieldAlert,
  FileText,
  AlertTriangle,
  Lock,
  Box,
  CheckCircle2,
  Share2,
  ImageOff,
} from "lucide-react"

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
  const [failedImage, setFailedImage] = useState<string | null>(null)

  if (!item) return null

  const catConfig = CATEGORIES_CONFIG[item.categoryCode] || CATEGORIES_CONFIG.C
  const imageFailed = item.image === failedImage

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
        {item.image && !imageFailed ? (
          <div className="relative h-64 w-full rounded-card overflow-hidden bg-surface border border-line">
            <img
              src={item.image}
              alt={item.title}
              onError={() => setFailedImage(item.image ?? null)}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 right-3">
              <StatusBadge status={item.status} />
            </div>
            {item.vaultLocation && (
              <div className="absolute bottom-3 left-3 bg-surface border border-line px-3 py-1.5 rounded-card text-xs text-body flex items-center gap-2">
                <Lock size={13} className="text-accent-fg" />
                <span>
                  Vault Location: {item.vaultLocation.vaultId} (
                  {item.vaultLocation.shelf})
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-card border border-line bg-surface-2 text-center">
            <ImageOff size={24} className="text-muted" aria-hidden="true" />
            <span className="text-sm text-muted">
              {item.image ? "Photo unavailable" : "No photo provided"}
            </span>
          </div>
        )}

        {/* Category Specific Warning or Disclaimer (Pillar 2 Requirement) */}
        {catConfig.warning && (
          <div className="p-4 rounded-card bg-warning/10 border border-warning/30 text-warning text-xs flex items-start gap-3">
            <ShieldAlert size={18} className="text-warning shrink-0 mt-0.5" />
            <div>
              <strong className="block font-semibold text-warning">
                Category {catConfig.code} Protocol ({catConfig.name})
              </strong>
              <p className="mt-0.5 text-warning/90 leading-relaxed">
                {catConfig.warning}
              </p>
            </div>
          </div>
        )}

        {catConfig.disclaimer && (
          <div className="p-4 rounded-card bg-info/10 border border-info/30 text-info text-xs flex items-start gap-3">
            <AlertTriangle size={16} className="text-info shrink-0 mt-0.5" />
            <p className="leading-relaxed">{catConfig.disclaimer}</p>
          </div>
        )}

        {/* Item Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-card bg-surface-2 border border-line">
          <div>
            <span className="text-xs font-semibold text-muted  block">
              Found / Lost Location
            </span>
            <p className="text-xs font-semibold text-heading flex items-center gap-1.5 mt-1">
              <MapPin size={13} className="text-accent-fg shrink-0" />
              {item.location}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-muted  block">
              Reported Time
            </span>
            <p className="text-xs font-semibold text-heading flex items-center gap-1.5 mt-1">
              <Clock size={13} className="text-accent-fg shrink-0" />
              {item.date}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-muted  block">
              Item Category
            </span>
            <p className="text-xs font-semibold text-heading mt-1">
              {catConfig.name} ({catConfig.shortLabel})
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-muted  block">
              Current Claims Status
            </span>
            <p className="text-xs font-semibold text-heading mt-1">
              {item.claimCount} active verification claim
              {item.claimCount === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        {/* Description */}
        <div>
          <h4 className="text-xs font-semibold text-body  mb-1.5">
            Reported Description
          </h4>
          <p className="text-sm text-body leading-relaxed bg-surface-2 p-4 rounded-card border border-line">
            {item.description}
          </p>
        </div>

        {/* Privacy Guard Notice (Pillar 3 requirement) */}
        <div className="flex items-start gap-2 rounded-card border border-line bg-surface p-4 text-sm text-body">
          <FileText
            size={16}
            className="mt-0.5 shrink-0 text-muted"
            aria-hidden="true"
          />
          <span>Reporter details are not displayed in this item view.</span>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-line flex items-center justify-between gap-3">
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
