import React, { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { fadeUp, staggerContainer } from '../../lib/motion'
import type { Item, Claim } from '../../types'
import { CAMPUS_LOCATIONS, CAMPUS_LOCATION_BY_ID } from '../../data/locations'
import HeroSection from './HeroSection'
import ItemCard from './ItemCard'
import StatCard from '../common/StatCard'
import { CATEGORIES } from './HeroSection'
import { Inbox, PackageCheck, Clock, Vault, Search, MapPin, X, AlertTriangle, RefreshCw } from 'lucide-react'

const statusTabs = ['All', 'Lost', 'Found', 'In Vault', 'Claimed'] as const
const BLOCK_IDS = new Set(['pja-block', 'pg-block', 'mech-block'])
type BrowseFilters = { location: string; floor: number | null; status: string; category: string; query: string }

function readFiltersFromUrl(): BrowseFilters {
  const params = new URLSearchParams(window.location.search)
  const location = CAMPUS_LOCATION_BY_ID[params.get('location') ?? ''] ? params.get('location')! : ''
  const locationEntry = CAMPUS_LOCATION_BY_ID[location]
  const rawFloor = Number(params.get('floor'))
  const floor = locationEntry?.floors && Number.isInteger(rawFloor) && rawFloor >= 1 && rawFloor <= locationEntry.floors ? rawFloor : null
  const status = statusTabs.includes(params.get('status') as typeof statusTabs[number]) ? params.get('status')! : 'All'
  const categoryCode = params.get('cat')?.toUpperCase() ?? ''
  const category = categoryCode ? CATEGORIES.find((entry) => entry.code === categoryCode)?.label ?? 'All Items' : 'All Items'
  return { location, floor, status, category, query: params.get('q') ?? '' }
}

function updateUrl(filters: BrowseFilters, mode: 'push' | 'replace' = 'push') {
  const params = new URLSearchParams()
  if (filters.location) params.set('location', filters.location)
  if (filters.floor && BLOCK_IDS.has(filters.location)) params.set('floor', String(filters.floor))
  if (filters.status !== 'All') params.set('status', filters.status)
  const category = CATEGORIES.find((entry) => entry.label === filters.category)?.code
  if (category) params.set('cat', category)
  if (filters.query.trim()) params.set('q', filters.query.trim())
  const suffix = params.toString()
  const next = `${window.location.pathname}${suffix ? `?${suffix}` : ''}${window.location.hash}`
  if (next === `${window.location.pathname}${window.location.search}${window.location.hash}`) return
  window.history[mode === 'push' ? 'pushState' : 'replaceState']({}, '', next)
}

function matchesLocation(item: Item, locationId: string, floor: number | null) {
  if (!locationId) return true
  const location = CAMPUS_LOCATION_BY_ID[locationId]
  if (!location) return true
  if (BLOCK_IDS.has(locationId)) {
    const inBlock = item.locationId === locationId || item.parentBlock === location.name
    return inBlock && (!floor || item.floor === floor)
  }
  return item.locationId === locationId
}

function matchesQuery(item: Item, query: string) {
  const q = query.trim().toLocaleLowerCase()
  if (!q) return true
  const locationName = CAMPUS_LOCATION_BY_ID[item.locationId]?.name ?? ''
  return [item.title, item.id, item.description, item.location, locationName].some((value) => value.toLocaleLowerCase().includes(q))
}

export interface StudentDashboardProps {
  items: Item[]
  claims?: Claim[]
  loading?: boolean
  claimsLoading?: boolean
  error?: string | null
  onRetry?: () => void
  onOpenItem: (item: Item) => void
  onNavigateToReport: (locationId?: string, floor?: number) => void
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  items,
  claims,
  loading = false,
  claimsLoading = false,
  error = null,
  onRetry,
  onOpenItem,
  onNavigateToReport,
}) => {
  const [initialFilters] = useState(readFiltersFromUrl)
  const [query, setQuery] = useState(initialFilters.query)
  const [searchDraft, setSearchDraft] = useState(initialFilters.query)
  const [selectedStatus, setSelectedStatus] = useState(initialFilters.status)
  const [selectedCategory, setSelectedCategory] = useState(initialFilters.category)
  const [selectedLocation, setSelectedLocation] = useState(initialFilters.location)
  const [selectedFloor, setSelectedFloor] = useState<number | null>(initialFilters.floor)
  const [visibleCount, setVisibleCount] = useState(12)
  const statusTabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(searchDraft), 250)
    return () => window.clearTimeout(timer)
  }, [searchDraft])

  useEffect(() => {
    updateUrl({ location: selectedLocation, floor: selectedFloor, status: selectedStatus, category: selectedCategory, query })
  }, [query, selectedStatus, selectedCategory, selectedLocation, selectedFloor])

  useEffect(() => {
    const onPopState = () => {
      const next = readFiltersFromUrl()
      setSelectedLocation(next.location)
      setSelectedFloor(next.floor)
      setSelectedStatus(next.status)
      setSelectedCategory(next.category)
      setQuery(next.query)
      setSearchDraft(next.query)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => setVisibleCount(12), [query, selectedStatus, selectedCategory, selectedLocation, selectedFloor])

  const locationAndQueryItems = useMemo(() => items.filter((item) =>
    matchesLocation(item, selectedLocation, selectedFloor) && matchesQuery(item, query)),
  [items, selectedLocation, selectedFloor, query])

  const categoryCountItems = useMemo(() => locationAndQueryItems.filter((item) =>
    (selectedStatus === 'All' || item.status === selectedStatus)), [locationAndQueryItems, selectedStatus])

  const statusCountItems = useMemo(() => locationAndQueryItems.filter((item) =>
    selectedCategory === 'All Items' || item.categoryCode === CATEGORIES.find((category) => category.label === selectedCategory)?.code),
  [locationAndQueryItems, selectedCategory])

  const statusCounts = useMemo(() => Object.fromEntries(statusTabs.map((status) => [
    status,
    status === 'All' ? statusCountItems.length : statusCountItems.filter((item) => item.status === status).length,
  ])), [statusCountItems])

  const filteredItems = useMemo(() => categoryCountItems.filter((item) =>
    selectedCategory === 'All Items' || item.categoryCode === CATEGORIES.find((category) => category.label === selectedCategory)?.code),
  [categoryCountItems, selectedCategory])

  // Real statistics derived from application data
  const openReportsCount = useMemo(() => items.filter((item) => item.status === 'Lost').length, [items])
  const reunitedItemsCount = useMemo(() => items.filter((item) => item.status === 'Claimed').length, [items])
  const claimsAwaitingReviewCount = useMemo(() => {
    if (!claims) return 0
    return claims.filter((claim) => claim.status === 'Under Review' || claim.status === 'Proof Requested').length
  }, [claims])
  const inVaultCount = useMemo(() => items.filter((item) => item.status === 'In Vault').length, [items])

  const filtersActive = Boolean(selectedLocation || selectedFloor || selectedStatus !== 'All' || selectedCategory !== 'All Items' || searchDraft.trim())
  const selectedLocationInfo = CAMPUS_LOCATION_BY_ID[selectedLocation]
  const clearFilters = () => {
    setSelectedLocation('')
    setSelectedFloor(null)
    setSelectedStatus('All')
    setSelectedCategory('All Items')
    setQuery('')
    setSearchDraft('')
  }
  const handleStatusTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const direction = event.key === 'ArrowRight' ? 1 : -1
    const nextIndex = (index + direction + statusTabs.length) % statusTabs.length
    setSelectedStatus(statusTabs[nextIndex])
    statusTabRefs.current[nextIndex]?.focus()
  }

  return (
    <div className="w-full">
      <HeroSection
        items={items}
        categoryCountItems={categoryCountItems}
        onReportLost={() => onNavigateToReport()}
        onReportFound={() => onNavigateToReport()}
        onBrowseItems={() => document.getElementById('browse-items-section')?.scrollIntoView({ behavior: 'smooth' })}
        activeCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onOpenCard={(id) => { const found = items.find((item) => item.id === id); if (found) onOpenItem(found) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 text-left" id="browse-items-section">
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <motion.div variants={fadeUp}><StatCard label="Open Reports" value={openReportsCount} note="Items reported lost" icon={Inbox} tone="navy" /></motion.div>
          <motion.div variants={fadeUp}><StatCard label="Items Reunited" value={reunitedItemsCount} note="Returned to owners" icon={PackageCheck} tone="teal" /></motion.div>
          <motion.div variants={fadeUp}><StatCard label="Claims Awaiting Review" value={claimsAwaitingReviewCount} note={claimsLoading ? 'Loading…' : 'Pending verification'} icon={Clock} tone="amber" /></motion.div>
          <motion.div variants={fadeUp}><StatCard label="Currently in Vault" value={inVaultCount} note="Chief Security custody" icon={Vault} tone="blue" /></motion.div>
        </motion.div>

        <motion.div className="space-y-4" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }}>
          <div className="text-center md:text-left">
            <h2 className="m-0 text-[28px] font-extrabold leading-tight tracking-[-0.01em] text-white md:text-[40px]">Campus Recovery Index</h2>
            <h3 className="mt-2 text-xl font-semibold text-[#C9CEE6]">Browse Campus Items</h3>
            <p className="mt-1.5 text-sm text-body">
              {loading
                ? 'Loading campus items from Supabase…'
                : error
                ? 'Could not load campus items.'
                : `Showing ${filteredItems.length} active records with masked student identity.`}
            </p>
          </div>

          <div className="w-full overflow-x-auto py-1">
            <div role="tablist" aria-label="Filter by item status" className="mx-auto flex w-max items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 backdrop-blur-sm">
              {statusTabs.map((status, index) => {
                const isActive = selectedStatus === status
                return <button key={status} type="button" onClick={() => setSelectedStatus(status)} ref={(element) => { statusTabRefs.current[index] = element }} onKeyDown={(event) => handleStatusTabKeyDown(event, index)} role="tab" aria-selected={isActive} tabIndex={isActive ? 0 : -1} className={`relative isolate flex min-h-10 flex-none cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 sm:px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${isActive ? 'text-white' : 'text-[#A7ADC7] hover:text-white'}`}>
                  {isActive && <motion.span layoutId="status-tab-indicator" transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0 -z-10 rounded-full bg-white/[0.12]" aria-hidden="true" />}
                  <span className="relative">{status}</span><span className="relative text-[10px] text-current/75">{statusCounts[status] ?? 0}</span>
                </button>
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/80 p-3 sm:grid-cols-12">
            <div className="relative flex items-center sm:col-span-6">
              <Search size={16} className="pointer-events-none absolute left-3.5 text-zinc-500" />
              <input aria-label="Search campus items" type="search" value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="Search by item name, ID, or description..." className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2.5 pl-10 pr-10 text-xs text-zinc-100 placeholder-zinc-500 focus:border-teal-500 focus:outline-none sm:text-sm" />
              {searchDraft && <button type="button" aria-label="Clear search" onClick={() => { setSearchDraft(''); setQuery('') }} className="absolute right-3 text-zinc-500 hover:text-zinc-300"><X size={14} /></button>}
            </div>
            <div className="relative flex items-center sm:col-span-4">
              <MapPin size={16} className="pointer-events-none absolute left-3.5 text-zinc-500" />
              <select aria-label="Filter by campus location" value={selectedLocation} onChange={(event) => { setSelectedLocation(event.target.value); setSelectedFloor(null) }} className="w-full cursor-pointer appearance-none rounded-xl border border-zinc-800 bg-zinc-950 py-2.5 pl-10 pr-8 text-xs text-zinc-200 focus:border-teal-500 focus:outline-none sm:text-sm">
                <option value="">All Campus Locations</option>
                {['Academic Blocks', 'Departments', 'Food', 'Halls & Sports'].map((group) => <optgroup key={group} label={group}>{CAMPUS_LOCATIONS.filter((location) => location.group === group).map((location) => <option key={location.id} value={location.id}>{location.name}</option>)}</optgroup>)}
              </select>
            </div>
            {selectedLocationInfo?.floors && <div className="sm:col-span-2"><select aria-label="Filter by floor" value={selectedFloor ?? ''} onChange={(event) => setSelectedFloor(event.target.value ? Number(event.target.value) : null)} className="w-full cursor-pointer appearance-none rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-xs text-zinc-200 focus:border-teal-500 focus:outline-none sm:text-sm"><option value="">All floors</option>{Array.from({ length: selectedLocationInfo.floors }, (_, index) => index + 1).map((floor) => <option key={floor} value={floor}>Floor {floor}</option>)}</select></div>}
          </div>

          {filtersActive && <div className="flex flex-wrap items-center gap-2 pt-1 text-xs"><span className="text-[11px] font-semibold text-zinc-500">Active filters:</span>{selectedCategory !== 'All Items' && <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-zinc-200">{selectedCategory}</span>}{selectedStatus !== 'All' && <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-zinc-200">Status: {selectedStatus}</span>}{selectedLocationInfo && <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-zinc-200">Loc: {selectedLocationInfo.name}{selectedFloor ? ` · Floor ${selectedFloor}` : ''}</span>}{searchDraft.trim() && <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-zinc-200">Search: {searchDraft}</span>}<button type="button" onClick={clearFilters} className="ml-1 cursor-pointer font-semibold text-teal-400 hover:text-teal-300">Clear filters</button></div>}
        </motion.div>

        {loading ? (
          <div role="status" aria-busy="true" className="space-y-4">
            <p className="sr-only">Loading campus items…</p>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                  className="flex h-[340px] flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-line)] bg-[var(--color-surface-2)] animate-pulse"
                >
                  <div className="h-44 w-full bg-[var(--color-surface-2)]/90" />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div className="space-y-2.5">
                      <div className="h-4 w-3/4 rounded bg-zinc-800" />
                      <div className="h-3 w-full rounded bg-zinc-800/70" />
                      <div className="h-3 w-2/3 rounded bg-zinc-800/70" />
                    </div>
                    <div className="space-y-2 border-t border-[var(--color-line)] pt-3">
                      <div className="h-3 w-1/2 rounded bg-zinc-800/70" />
                      <div className="h-8 w-full rounded-xl bg-zinc-800" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div role="alert" className="space-y-3 rounded-[var(--radius-card)] border border-rose-500/30 bg-rose-950/25 p-8 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-950/80 text-rose-400 border border-rose-500/30">
              <AlertTriangle size={22} />
            </div>
            <h3 className="text-base font-bold text-white">Unable to load campus items</h3>
            <p className="mx-auto max-w-md text-xs text-rose-200/85 leading-relaxed">{error}</p>
            {onRetry && (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-control)] border border-[var(--color-line)] bg-[var(--color-surface-2)] px-4 text-xs font-semibold text-[var(--color-heading)] transition-colors hover:border-white/20 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <RefreshCw size={14} />
                  Retry
                </button>
              </div>
            )}
          </div>
        ) : items.length === 0 ? (
          <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-line)] bg-[var(--color-surface-2)]/40 p-8 py-16 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-800 text-zinc-400">
              <Inbox size={22} />
            </div>
            <h3 className="text-base font-bold text-white">No campus items reported yet</h3>
            <p className="mx-auto max-w-md text-xs text-zinc-400 leading-relaxed">
              Active lost and found items on campus will appear here once submitted and published.
            </p>
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => onNavigateToReport(selectedLocation || undefined, selectedFloor ?? selectedLocationInfo?.floor)}
                className="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] bg-teal-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-teal-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Report a lost or found item
              </button>
            </div>
          </div>
        ) : filteredItems.length === 0 ? <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--color-line)] bg-[var(--color-surface-2)]/40 p-8 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-800 text-zinc-500"><Search size={22} /></div>
          <h3 className="text-base font-bold text-white">No items match these filters</h3>
          <div className="flex flex-wrap justify-center gap-3"><button type="button" onClick={clearFilters} className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-control)] border border-[var(--color-line)] bg-[var(--color-surface-2)] px-4 text-xs font-semibold text-[var(--color-heading)] transition-colors hover:border-white/20 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">Clear filters</button><button type="button" onClick={() => onNavigateToReport(selectedLocation || undefined, selectedFloor ?? selectedLocationInfo?.floor)} className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-control)] bg-teal-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-teal-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">Report a lost item here</button></div>
        </div> : <>
          <motion.div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }}>
            <AnimatePresence mode="popLayout" initial={false}>{filteredItems.slice(0, visibleCount).map((item) => <motion.div key={item.id} layout={!reduceMotion} initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: 8 }} transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}><ItemCard item={item} onViewDetails={onOpenItem} /></motion.div>)}</AnimatePresence>
          </motion.div>
          {filteredItems.length > visibleCount && <div className="flex justify-center"><button type="button" onClick={() => setVisibleCount((count) => count + 12)} className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-control)] border border-[var(--color-line)] bg-[var(--color-surface-2)] px-5 text-sm font-semibold text-[var(--color-heading)] transition-colors hover:border-white/20 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">Load more</button></div>}
        </>}
      </div>
    </div>
  )
}

export default StudentDashboard
