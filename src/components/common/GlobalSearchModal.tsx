import React, { useState, useEffect } from 'react'
import Modal from './Modal'
import CategoryBadge from './CategoryBadge'
import StatusBadge from './StatusBadge'
import { Item } from '../../types'
import { Search, MapPin, ArrowRight } from 'lucide-react'

export interface GlobalSearchModalProps {
  isOpen: boolean
  onClose: () => void
  items: Item[]
  onSelectItem: (item: Item) => void
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose, items, onSelectItem }) => {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setActiveIndex(0)
    }
  }, [isOpen])

  const results = items.filter((item) => {
    if (!query.trim()) return true
    const q = query.toLowerCase()
    return item.title.toLowerCase().includes(q) || item.location.toLowerCase().includes(q) || item.category.toLowerCase().includes(q) || item.id.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
  }).slice(0, 8)
  const activeItem = results[activeIndex]
  const optionId = (item: Item) => `search-option-${encodeURIComponent(item.id)}`
  const selectItem = (item: Item) => {
    onSelectItem(item)
    onClose()
  }

  return <Modal isOpen={isOpen} onClose={onClose} maxWidth="2xl" showClose={false}>
    <section className="global-search-palette overflow-hidden rounded-card border border-line bg-surface shadow-overlay">
      <div className="relative flex items-center border-b border-line px-4">
        <Search size={20} className="pointer-events-none absolute left-7 text-muted" aria-hidden="true" />
        <input
          type="text"
          autoFocus
          role="combobox"
          aria-label="Search campus items"
          aria-expanded={isOpen}
          aria-controls="global-search-results"
          aria-activedescendant={activeItem ? optionId(activeItem) : undefined}
          value={query}
          onChange={(event) => { setQuery(event.target.value); setActiveIndex(0) }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' && results.length) { event.preventDefault(); setActiveIndex((index) => (index + 1) % results.length) }
            if (event.key === 'ArrowUp' && results.length) { event.preventDefault(); setActiveIndex((index) => (index - 1 + results.length) % results.length) }
            if (event.key === 'Enter' && activeItem) { event.preventDefault(); selectItem(activeItem) }
          }}
          placeholder="Search items, IDs, categories or locations"
          className="h-12 w-full bg-transparent pl-10 pr-3 text-base text-heading outline-none placeholder:text-muted"
        />
      </div>
      <div id="global-search-results" role="listbox" aria-label="Search results" className="max-h-[min(60vh,28rem)] overflow-y-auto divide-y divide-line">
        {results.length === 0 ? <p className="px-5 py-8 text-center text-sm text-muted">No matches for “{query}”</p> : results.map((item, index) => {
          const active = index === activeIndex
          return <div key={item.id} id={optionId(item)} role="option" aria-selected={active} onMouseEnter={() => setActiveIndex(index)} onClick={() => selectItem(item)} className={`relative flex cursor-pointer items-center justify-between gap-3 px-4 py-3 pl-5 ${active ? 'bg-surface-2' : 'hover:bg-surface-2'}`}>
            {active && <span className="absolute inset-y-0 left-0 w-0.5 bg-accent" aria-hidden="true" />}
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-control border border-line bg-surface-2">
                {item.image ? <img src={item.image} alt="" className="h-full w-full object-cover" /> : <Search size={16} className="text-muted" aria-hidden="true" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2"><h4 className="truncate text-sm font-semibold text-heading">{item.title}</h4><CategoryBadge categoryCode={item.categoryCode} size="sm" showLabel={false} /></div>
                <div className="mt-1 flex items-center gap-3 text-xs text-body"><span className="flex min-w-0 items-center gap-1"><MapPin size={12} className="shrink-0 text-muted" aria-hidden="true" /><span className="max-w-[180px] truncate">{item.location}</span></span><span className="truncate font-mono text-xs text-muted">{item.id}</span></div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2"><StatusBadge status={item.status} /><ArrowRight size={14} className="text-muted" aria-hidden="true" /></div>
          </div>
        })}
      </div>
      <footer className="border-t border-line px-4 py-2 text-xs text-muted"><span className="global-search-hints font-mono">↑↓ navigate · ↵ select · esc close</span></footer>
    </section>
  </Modal>
}

export default GlobalSearchModal
