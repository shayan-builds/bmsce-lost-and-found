import React, { useState, useEffect } from 'react'
import Modal from './Modal'
import CategoryBadge from './CategoryBadge'
import StatusBadge from './StatusBadge'
import { Item } from '../../types'
import { getLocationLabel } from '../../data/locations'
import { Search, MapPin, ArrowRight, CornerDownLeft } from 'lucide-react'

export interface GlobalSearchModalProps {
  isOpen: boolean
  onClose: () => void
  items: Item[]
  onSelectItem: (item: Item) => void
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  items,
  onSelectItem,
}) => {
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (isOpen) {
      setQuery('')
    }
  }, [isOpen])

  const results = items.filter((item) => {
    if (!query.trim()) return true
    const q = query.toLowerCase()
    return (
      item.title.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    )
  }).slice(0, 8)

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="2xl" showClose={false}>
      <div className="space-y-4">
        {/* Search Bar Input */}
        <div className="relative flex items-center">
          <Search size={20} className="absolute left-4 text-zinc-400 pointer-events-none" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search items by name, ID, category (A-E), or campus location..."
            className="w-full pl-12 pr-16 py-3.5 bg-zinc-900 border border-zinc-700 rounded-xl text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-teal-500 transition-colors shadow-inner"
          />
          <div className="absolute right-3 flex items-center gap-1.5">
            <kbd className="px-2 py-1 text-[10px] font-mono font-bold bg-zinc-800 text-zinc-400 rounded border border-zinc-700">
              ESC
            </kbd>
          </div>
        </div>

        {/* Quick Hint */}
        <div className="flex items-center justify-between text-xs text-zinc-500 px-1">
          <span>{results.length} campus items found</span>
          <span className="flex items-center gap-1">
            <CornerDownLeft size={12} /> Press Enter to select
          </span>
        </div>

        {/* Results List */}
        <div className="divide-y divide-zinc-800/80 max-h-[360px] overflow-y-auto rounded-xl border border-zinc-800/80 bg-zinc-900/40">
          {results.length === 0 ? (
            <div className="p-8 text-center text-zinc-500">
              <p className="text-sm font-medium">No campus items match "{query}"</p>
              <p className="text-xs text-zinc-600 mt-1">
                Try searching for "AirPods", "ID Card", "{getLocationLabel('pja-block', 1)}", or "Wallet"
              </p>
            </div>
          ) : (
            results.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelectItem(item)
                  onClose()
                }}
                className="p-3.5 hover:bg-zinc-800/60 cursor-pointer transition-colors flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-lg bg-zinc-800 overflow-hidden shrink-0 border border-zinc-700/60 flex items-center justify-center">
                    {item.image ? (
                      <img src={item.image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Search size={16} className="text-zinc-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-zinc-100 group-hover:text-teal-400 transition-colors truncate">
                        {item.title}
                      </h4>
                      <CategoryBadge categoryCode={item.categoryCode} size="sm" showLabel={false} />
                    </div>
                    <div className="flex items-center gap-3 text-xs text-zinc-400 mt-0.5">
                      <span className="flex items-center gap-1">
                        <MapPin size={11} className="text-zinc-500" />
                        <span className="truncate max-w-[180px]">{item.location}</span>
                      </span>
                      <span className="font-mono text-zinc-500 text-[11px]">{item.id}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={item.status} />
                  <ArrowRight size={14} className="text-zinc-600 group-hover:text-teal-400 transition-colors" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  )
}

export default GlobalSearchModal
