import React, { useEffect, useState } from "react"
import type { Item, ItemCategoryCode } from "../../types"
import { CAMPUS_LOCATION_BY_ID } from "../../data/locations"
import { ArrowDown, MapPin, Plus, Search } from "lucide-react"
import Button from "../common/Button"
import Chip from "../common/Chip"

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

export const CATEGORIES: {
  id: string
  label: string
  code?: ItemCategoryCode
}[] = [
  { id: "all", label: "All Items" },
  { id: "cat-a", label: "Cat A: Sensitive", code: "A" },
  { id: "cat-b", label: "Cat B: Electronics", code: "B" },
  { id: "cat-c", label: "Cat C: Standard", code: "C" },
  { id: "cat-d", label: "Cat D: Essentials", code: "D" },
  { id: "cat-e", label: "Cat E: Perishables", code: "E" },
] as const

export const HeroSection: React.FC<HeroSectionProps> = ({
  items,
  categoryCountItems = items,
  onReportLost,
  onReportFound,
  onBrowseItems,
  activeCategory = "All Items",
  onSelectCategory,
}) => {
  const [selectedCat, setSelectedCat] = useState(activeCategory)

  useEffect(() => setSelectedCat(activeCategory), [activeCategory])

  const categoriesWithCounts = CATEGORIES.map((category) => ({
    ...category,
    count: category.code
      ? categoryCountItems.filter((item) => item.categoryCode === category.code)
          .length
      : categoryCountItems.length,
  }))

  const topLocations = Object.entries(
    items.reduce<Record<string, number>>((counts, item) => {
      if (item.locationId)
        counts[item.locationId] = (counts[item.locationId] ?? 0) + 1
      return counts
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id, count]) => ({
      name: CAMPUS_LOCATION_BY_ID[id]?.name ?? "Campus location",
      count,
    }))

  const handleCategoryClick = (categoryLabel: string) => {
    setSelectedCat(categoryLabel)
    onSelectCategory?.(categoryLabel)
    document
      .getElementById("browse-section")
      ?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <section
      aria-labelledby="student-home-title"
      className="border-b border-line bg-surface"
    >
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-center lg:gap-12 lg:px-8">
        <div className="max-w-2xl">
          <p className="mb-2 text-sm font-semibold text-accent-fg">
            BMSCE Lost &amp; Found
          </p>
          <h1
            id="student-home-title"
            className="m-0 text-3xl font-semibold leading-tight tracking-tight text-heading sm:text-4xl"
          >
            Find belongings reported on campus
          </h1>
          <p className="mt-3 max-w-xl text-base leading-7 text-body">
            Browse current reports, or add a report for something you lost or
            found at BMSCE.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="md"
              icon={Plus}
              onClick={onReportLost}
            >
              I lost something
            </Button>
            <Button
              variant="outline"
              size="md"
              icon={Search}
              onClick={onReportFound}
            >
              I found something
            </Button>
            <button
              type="button"
              onClick={onBrowseItems}
              className="inline-flex min-h-10 items-center gap-2 rounded-control px-3 text-sm font-medium text-body transition-colors hover:bg-surface-2 hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-fg"
            >
              Browse items <ArrowDown size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        <aside
          aria-label="Campus report locations"
          className="rounded-card border border-line bg-surface-2/60 p-5"
        >
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-heading">
            <MapPin size={16} className="text-accent-fg" aria-hidden="true" />
            <h2 className="m-0 text-sm font-semibold text-heading">
              Campus locations
            </h2>
          </div>
          {topLocations.length > 0 ? (
            <ul className="m-0 list-none divide-y divide-line p-0">
              {topLocations.map((location) => (
                <li
                  key={location.name}
                  className="flex items-center justify-between gap-4 py-2.5 text-sm"
                >
                  <span className="truncate text-body">{location.name}</span>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted">
                    {location.count}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 text-sm leading-6 text-body">
              Campus locations will appear as item reports are added.
            </p>
          )}
        </aside>
      </div>

      <div
        id="browse-section"
        className="mx-auto max-w-7xl px-4 pb-5 sm:px-6 lg:px-8"
      >
        <div
          role="group"
          aria-label="Filter by item category"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {categoriesWithCounts.map((category) => {
            const selected =
              selectedCat.toLowerCase() === category.label.toLowerCase()
            return (
              <Chip
                key={category.id}
                selected={selected}
                onClick={() => handleCategoryClick(category.label)}
              >
                {category.label}
                <span className="rounded-full bg-surface-2/60 px-1.5 font-mono text-xs tabular-nums text-current/75">
                  {category.count}
                </span>
              </Chip>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default HeroSection
