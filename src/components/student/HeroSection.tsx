import React, { useState } from 'react'
import { motion, useInView, useMotionValue, useTransform, animate } from 'motion/react'
import type { Item, ItemCategoryCode } from '../../types'
import { CAMPUS_LOCATION_BY_ID } from '../../data/locations'
import { ShieldCheck, Search, Plus, CheckCircle2 } from 'lucide-react'
import Button from '../common/Button'
import Card from '../common/Card'
import Chip from '../common/Chip'
import Badge from '../common/Badge'
import { fadeUp, scaleIn, staggerContainer } from '../../lib/motion'

export interface HeroSectionProps {
  items: Item[]
  categoryCountItems?: Item[]
  onReportLost?: () => void
  onReportFound?: () => void
  onBrowseItems?: () => void
  activeCategory?: string
  onSelectCategory?: (category: string) => void
  onOpenCard?: (itemId: string) => void
}

export const CATEGORIES: { id: string; label: string; code?: ItemCategoryCode }[] = [
  { id: 'all', label: 'All Items' },
  { id: 'cat-a', label: 'Cat A: Sensitive', code: 'A' },
  { id: 'cat-b', label: 'Cat B: Electronics', code: 'B' },
  { id: 'cat-c', label: 'Cat C: Standard', code: 'C' },
  { id: 'cat-d', label: 'Cat D: Essentials', code: 'D' },
  { id: 'cat-e', label: 'Cat E: Perishables', code: 'E' },
] as const

const ACTIVITY_POINTS = [18, 22, 20, 28, 26, 34, 31, 38, 42, 40, 48, 52, 50, 58, 62, 57, 66, 72, 70, 76, 80, 78, 84, 90, 88, 94, 98, 104, 100, 110]

function ActivityChart() {
  const width = 320
  const height = 140
  const pad = 8
  const max = Math.max(...ACTIVITY_POINTS)
  const coords = ACTIVITY_POINTS.map((value, index) => {
    const x = pad + (index / (ACTIVITY_POINTS.length - 1)) * (width - pad * 2)
    const y = height - pad - (value / max) * (height - pad * 2)
    return `${x},${y}`
  })
  const line = coords.join(' ')
  const area = `${pad},${height - pad} ${line} ${width - pad},${height - pad}`

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-36 w-full" role="img" aria-label="30-day campus recovery activity">
      <defs>
        <linearGradient id="hero-line" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#2F6BFF" />
          <stop offset="100%" stopColor="#7B4DFF" />
        </linearGradient>
        <linearGradient id="hero-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#2F6BFF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#7B4DFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#hero-area)" />
      <motion.polyline points={line} fill="none" stroke="url(#hero-line)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: 'easeInOut' }} />
    </svg>
  )
}

function ReunionCount() {
  const ref = React.useRef<HTMLParagraphElement>(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  const count = useMotionValue(0)
  const rounded = useTransform(count, (value) => Math.round(value))
  const [display, setDisplay] = React.useState(0)

  React.useEffect(() => {
    if (!isInView) return
    const stop = rounded.on('change', (value) => setDisplay(value))
    const animation = animate(count, 318, { duration: 0.7, ease: 'easeOut' })
    return () => { stop(); animation.stop() }
  }, [count, isInView, rounded])

  return <p ref={ref} className="text-heading m-0 text-4xl font-extrabold tracking-tight">{display}</p>
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  items,
  categoryCountItems = items,
  onReportLost,
  onReportFound,
  onBrowseItems: _onBrowseItems,
  activeCategory = 'All Items',
  onSelectCategory,
}) => {
  const [selectedCat, setSelectedCat] = useState(activeCategory)
  React.useEffect(() => setSelectedCat(activeCategory), [activeCategory])
  const categoriesWithCounts = CATEGORIES.map((category) => ({
    ...category,
    count: category.code
      ? categoryCountItems.filter((item) => item.categoryCode === category.code).length
      : categoryCountItems.length,
  }))
  const topLocations = Object.entries(items.reduce<Record<string, number>>((counts, item) => {
    if (!item.locationId) return counts
    counts[item.locationId] = (counts[item.locationId] ?? 0) + 1
    return counts
  }, {}))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, count]) => ({ name: CAMPUS_LOCATION_BY_ID[id]?.name ?? 'Campus location', count }))

  const handleCategoryClick = (categoryLabel: string) => {
    setSelectedCat(categoryLabel)
    onSelectCategory?.(categoryLabel)
    const browseSection = document.getElementById('browse-section')
    browseSection?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="relative w-full overflow-x-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-20">
        <motion.div className="max-w-xl" variants={staggerContainer} initial="hidden" animate="visible">
          <div className="mb-6 flex flex-wrap items-center gap-2.5">
            <motion.span variants={fadeUp} className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-xs font-medium text-body">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
              </span>
              BMSCE Campus Active
            </motion.span>
            <motion.span variants={fadeUp} className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-1.5 text-xs font-medium text-body">
              <ShieldCheck size={14} className="text-success" aria-hidden="true" />
              Official Student Portal
            </motion.span>
          </div>

          <h1 className="text-heading m-0 text-[34px] leading-[1.12] font-extrabold tracking-tight sm:text-5xl lg:text-[56px]">
            <motion.span variants={fadeUp} className="block">Lost something on campus?</motion.span>
            <motion.span variants={fadeUp} className="block">Find it. Claim it.</motion.span>
            <motion.span variants={fadeUp} className="text-gradient-primary gradient-shimmer block">Get it back.</motion.span>
          </h1>

          <motion.p variants={fadeUp} className="text-body mt-5 max-w-lg text-sm leading-relaxed sm:text-base">
            Report missing belongings, match found items, and collect them from the campus recovery desk with a verified USN.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Button variant="primary" size="lg" icon={Plus} onClick={onReportLost}>
                I Lost Something
              </Button>
            </motion.div>
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Button variant="outline" size="lg" icon={Search} onClick={onReportFound}>
                I Found Something
              </Button>
            </motion.div>
          </motion.div>

          <motion.p variants={fadeUp} className="text-muted mt-5 text-sm">100% USN verified · 420+ items reunited</motion.p>
        </motion.div>

        <motion.div className="relative mx-auto w-full max-w-[520px]" variants={staggerContainer} initial="hidden" animate="visible">
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="flex flex-col gap-4 lg:block lg:min-h-[430px]">
            <motion.div variants={scaleIn} className="lg:absolute lg:top-0 lg:right-0 lg:left-10">
            <Card className="animate-float-card" hover>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="text-heading m-0 text-sm font-bold">30-day activity</p>
                  <p className="text-muted mt-1 mb-0 text-xs">Reports, matches, and vault handovers</p>
                </div>
                <Badge tone="blue" dot={false}>
                  Live
                </Badge>
              </div>
              <ActivityChart />
            </Card>
            </motion.div>

            <motion.div variants={scaleIn} className="lg:absolute lg:bottom-0 lg:left-0 lg:w-[48%]">
            <Card
              className="animate-float-card"
              style={{ animationDelay: '1.2s' }}
              hover
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-muted m-0 text-xs font-semibold uppercase tracking-wider">Items Reunited</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-success/12 text-success" aria-hidden="true">
                  <CheckCircle2 size={16} />
                </span>
              </div>
              <ReunionCount />
              <p className="text-muted mt-2 mb-0 text-xs">+24 verified this month</p>
            </Card>
            </motion.div>

            <motion.div variants={scaleIn} className="lg:absolute lg:right-0 lg:bottom-2 lg:w-[46%]">
            <Card
              className="animate-float-card"
              style={{ animationDelay: '2.4s' }}
              hover
            >
              <p className="text-heading mb-3 text-sm font-bold">Top Locations</p>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {topLocations.length === 0 ? (
                <li className="text-muted text-xs">No location reports yet</li>
              ) : (
                topLocations.map((loc) => (
                  <li key={loc.name} className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-body truncate">{loc.name}</span>
                    <span className="text-heading font-bold">{loc.count}</span>
                  </li>
                ))
              )}
              </ul>
            </Card>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <motion.div className="mx-auto max-w-7xl px-4 pt-2 pb-6 sm:px-6 lg:px-8" id="browse-section" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={fadeUp}>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categoriesWithCounts.map((category) => {
            const isActive = selectedCat.toLowerCase() === category.label.toLowerCase()
            return (
              <Chip key={category.id} selected={isActive} onClick={() => handleCategoryClick(category.label)}>
                {category.label}
                <span className={`rounded-full px-1.5 text-[10px] font-mono ${isActive ? 'bg-white/10 text-heading' : 'text-muted'}`}>
                  {category.count}
                </span>
              </Chip>
            )
          })}
        </div>
      </motion.div>
    </section>
  )
}

export default HeroSection
