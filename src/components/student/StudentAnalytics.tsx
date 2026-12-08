import React from "react"
import type { Item } from "../../types"
import { CAMPUS_LOCATIONS } from "../../data/locations"
import { CATEGORIES } from "./HeroSection"
import StatCard from "../common/StatCard"
import StateBlock from "../common/StateBlock"
import Button from "../common/Button"
import { PackageCheck, Building2, PackageSearch } from "lucide-react"

export interface StudentAnalyticsProps {
  items: Item[]
  loading: boolean
  error: string | null
  onRetry: () => void
}

export const StudentAnalytics: React.FC<StudentAnalyticsProps> = ({
  items,
  loading,
  error,
  onRetry,
}) => {
  const categoryBreakdown = CATEGORIES.flatMap((category) => {
    if (!category.code) return []
    const categoryItems = items.filter(
      (item) => item.categoryCode === category.code,
    )
    const recoveredCount = categoryItems.filter(
      (item) => item.status === "Claimed",
    ).length

    return categoryItems.length
      ? [
          {
            code: category.code,
            cat: category.label,
            count: categoryItems.length,
            recoveredCount,
            pct: Math.round((recoveredCount / categoryItems.length) * 100),
          },
        ]
      : []
  })
  const recoveredItems = items.filter((item) => item.status === "Claimed")
  const openLostReports = items.filter((item) => item.status === "Lost").length
  const inVaultItems = items.filter((item) => item.status === "In Vault").length
  const recoveryZones = CAMPUS_LOCATIONS.map((location) => {
    const count = recoveredItems.filter(
      (item) => item.locationId === location.id,
    ).length
    return {
      zone: location.name,
      count,
      share: recoveredItems.length
        ? `${Math.round((count / recoveredItems.length) * 100)}%`
        : "0%",
    }
  })
    .filter((zone) => zone.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  return (
    <section className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 text-left sm:px-6 lg:px-8">
      <header className="border-b border-line pb-6">
        <span className="text-sm font-medium text-accent-fg">
          Campus recovery
        </span>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
          Recovery overview
        </h1>
        <p className="mt-1 text-sm text-body">
          A summary based on items currently reported on campus.
        </p>
      </header>

      {loading ? (
        <StateBlock
          variant="loading"
          title="Loading recovery data"
          description="Fetching the latest campus item records."
          className="py-12"
        />
      ) : error ? (
        <StateBlock
          variant="error"
          title="Could not load recovery data"
          description={error}
          action={
            <Button variant="outline" size="sm" onClick={onRetry}>
              Try again
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <StateBlock
          variant="empty"
          title="No campus reports available"
          description="Recovery statistics will appear when campus item reports are available."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Items claimed"
              value={recoveredItems.length}
              note="Across current reports"
              icon={PackageCheck}
              tone="teal"
            />
            <StatCard
              label="Open lost reports"
              value={openLostReports}
              note="Awaiting a match"
              icon={PackageSearch}
              tone="navy"
            />
            <StatCard
              label="In the vault"
              value={inVaultItems}
              note="In campus custody"
              icon={Building2}
              tone="blue"
            />
            <StatCard
              label="Total reports"
              value={items.length}
              note="In the current campus feed"
              icon={Building2}
              tone="teal"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="space-y-4 rounded-card border border-line bg-surface p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                <div>
                  <h2 className="text-base font-semibold text-heading">
                    Claimed reports by category
                  </h2>
                  <p className="mt-1 text-sm text-body">
                    Claimed items among current reports
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs text-muted">
                  {items.length} reports
                </span>
              </div>

              {categoryBreakdown.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted">
                  No categorized reports are available in this feed.
                </p>
              ) : (
                <div className="space-y-4 pt-1">
                  {categoryBreakdown.map((category) => (
                    <div key={category.code} className="space-y-2">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-body">{category.cat}</span>
                        <span className="font-mono tabular-nums text-heading">
                          {category.recoveredCount} of {category.count}
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={`${category.cat} reports claimed`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={category.pct}
                        className="h-2 overflow-hidden rounded-full bg-page"
                      >
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${category.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-4 rounded-card border border-line bg-surface p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                <div>
                  <h2 className="text-base font-semibold text-heading">
                    Campus locations with claims
                  </h2>
                  <p className="mt-1 text-sm text-body">
                    Locations of claimed reports
                  </p>
                </div>
                <Building2
                  size={18}
                  className="shrink-0 text-muted"
                  aria-hidden="true"
                />
              </div>

              {recoveryZones.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted">
                  No claimed items appear in the current location data.
                </p>
              ) : (
                <div className="space-y-2 pt-1">
                  {recoveryZones.map((zone) => (
                    <div
                      key={zone.zone}
                      className="flex items-center justify-between gap-3 rounded-control border border-line bg-page p-3 text-sm"
                    >
                      <span className="min-w-0 truncate font-medium text-heading">
                        {zone.zone}
                      </span>
                      <span className="shrink-0 font-mono text-xs tabular-nums text-muted">
                        {zone.count} claimed · {zone.share}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </section>
  )
}

export default StudentAnalytics
