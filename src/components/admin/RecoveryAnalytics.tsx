import React, { useEffect, useState } from "react"

import type { User } from "../../types"

import {
  fetchRecoveryAnalytics,
  type AnalyticsFilters,
  type RecoveryAnalyticsData,
} from "../../lib/adminAuditAnalytics"

import StatCard from "../common/StatCard"

import { PackageSearch, PackageCheck, CheckCircle2 } from "lucide-react"

import Button from "../common/Button"

export default function RecoveryAnalytics({ user }: { user: User }) {
  const [filters, setFilters] = useState<AnalyticsFilters>({
    reportFrom: "",
    reportTo: "",
    handoverFrom: "",
    handoverTo: "",
    category: "",
  })

  const [data, setData] = useState<RecoveryAnalyticsData | null>(null)

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    setLoading(true)

    setError(null)

    fetchRecoveryAnalytics(user, filters)
      .then((result) => {
        if (active) setData(result)
      })
      .catch((cause: unknown) => {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load analytics.",
          )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [
    user,
    filters.reportFrom,
    filters.reportTo,
    filters.handoverFrom,
    filters.handoverTo,
    filters.category,
  ])

  const update = (key: keyof AnalyticsFilters, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }))

  const rateLabel =
    data?.recoveryRate === null || data?.recoveryRate === undefined
      ? "N/A"
      : data.recoveryRate.toFixed(1) + "%"

  return (
    <section className="mx-auto w-full max-w-[1440px] space-y-6 p-4 text-left sm:p-6 lg:p-8">
      <header className="pb-4 border-b border-line">
        <span className="text-sm font-medium text-accent-fg">
          Recovery reporting
        </span>
        <h2 className="text-xl sm:text-2xl font-semibold text-heading mt-1">
          Recovery Analytics
        </h2>
        <p className="mt-1 text-sm text-muted">
          Review report and handover activity from recorded portal data.
        </p>
        <p className="mt-1 text-xs text-muted">
          Report dates and handover dates filter separate measures. The cohort
          recovery rate remains all time.
        </p>
      </header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-3 bg-surface border border-line rounded-2xl">
        <label className="text-xs text-muted">
          Report creation from
          <input
            type="date"
            value={filters.reportFrom}
            onChange={(e) => update("reportFrom", e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl bg-page border border-line text-heading"
          />
        </label>
        <label className="text-xs text-muted">
          Report creation to
          <input
            type="date"
            value={filters.reportTo}
            onChange={(e) => update("reportTo", e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl bg-page border border-line text-heading"
          />
        </label>
        <label className="text-xs text-muted">
          Handover event from
          <input
            type="date"
            value={filters.handoverFrom}
            onChange={(e) => update("handoverFrom", e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl bg-page border border-line text-heading"
          />
        </label>
        <label className="text-xs text-muted">
          Handover event to
          <input
            type="date"
            value={filters.handoverTo}
            onChange={(e) => update("handoverTo", e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl bg-page border border-line text-heading"
          />
        </label>
        <label className="text-xs text-muted">
          Category
          <select
            value={filters.category}
            onChange={(e) => update("category", e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl bg-page border border-line text-heading"
          >
            <option value="">All categories</option>
            {["A", "B", "C", "D", "E"].map((category) => (
              <option key={category} value={category}>
                Category {category}
              </option>
            ))}
          </select>
        </label>
      </div>
      {loading ? (
        <p
          role="status"
          className="rounded-card border border-line bg-surface p-10 text-center text-body"
        >
          Loading analytics...
        </p>
      ) : error ? (
        <div className="p-8 text-center bg-surface border border-line rounded-2xl">
          <p role="alert" className="text-danger mb-3">
            {error}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setLoading(true)
              setError(null)
              fetchRecoveryAnalytics(user, filters)
                .then(setData)
                .catch((e: unknown) =>
                  setError(
                    e instanceof Error
                      ? e.message
                      : "Could not load analytics.",
                  ),
                )
                .finally(() => setLoading(false))
            }}
          >
            Retry
          </Button>
        </div>
      ) : (
        data && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Lost reports"
                value={data.lostReports}
                note="In the selected report date range"
                icon={PackageSearch}
                tone="amber"
              />
              <StatCard
                label="Found reports"
                value={data.foundReports}
                note="In the selected report date range"
                icon={PackageCheck}
                tone="teal"
              />
              <StatCard
                label="Items handed over"
                value={data.recoveryCount}
                note="In the selected handover date range"
                icon={PackageCheck}
                tone="emerald"
              />
              <StatCard
                label="Cohort recovery rate"
                value={rateLabel}
                note="All-time for the selected approved report cohort"
                icon={CheckCircle2}
                tone="blue"
              />
            </div>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <section className="rounded-card border border-line bg-surface p-5">
                <h3 className="font-semibold text-heading">
                  Report review outcomes
                </h3>
                <p className="mt-1 text-sm text-muted">
                  Distinct report rows in the selected report cohort
                </p>
                <dl className="mt-4 divide-y divide-line">
                  {[
                    ["Pending", data.pendingReports],

                    ["Approved", data.approvedReports],

                    ["Rejected", data.rejectedReports],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <dt className="text-body">{label}</dt>
                      <dd className="font-mono tabular-nums text-heading">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section className="rounded-card border border-line bg-surface p-5">
                <h3 className="font-semibold text-heading">
                  Claim review outcomes
                </h3>
                <p className="mt-1 text-sm text-muted">
                  Claims on reports in the selected report cohort
                </p>
                <dl className="mt-4 divide-y divide-line">
                  {[
                    ["Pending", data.pendingClaims],

                    ["Approved", data.approvedClaims],

                    ["Rejected", data.rejectedClaims],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <dt className="text-body">{label}</dt>
                      <dd className="font-mono tabular-nums text-heading">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="p-5 rounded-2xl bg-surface border border-line">
                <h3 className="font-bold text-heading">
                  Approved reports by category
                </h3>
                <p className="text-xs text-muted mt-1">
                  Distinct item rows in the selected report cohort.
                </p>
                {data.reportsByCategory.length ? (
                  <div className="mt-4 space-y-3">
                    {data.reportsByCategory.map((row) => {
                      const max = Math.max(
                        ...data.reportsByCategory.map((x) => x.count),
                        1,
                      )

                      return (
                        <div key={row.category} className="text-xs">
                          <div className="flex justify-between text-body">
                            <span>Category {row.category}</span>
                            <span>{row.count}</span>
                          </div>
                          <div className="h-2 mt-1 bg-surface-2 rounded">
                            <div
                              className="h-full bg-accent-fg rounded"
                              style={{ width: `${(row.count / max) * 100}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="mt-5 text-sm text-muted">
                    No approved reports in this selection.
                  </p>
                )}
              </div>
              <div className="p-5 rounded-2xl bg-surface border border-line">
                <h3 className="font-bold text-heading">
                  Report intake by month
                </h3>
                <p className="text-xs text-muted mt-1">
                  All report rows grouped by report created_at in the selected
                  report creation range, regardless of verification status.
                </p>
                {data.monthlyReports.length ? (
                  <div className="mt-4 space-y-2">
                    {data.monthlyReports.map((row) => {
                      const max = Math.max(
                        ...data.monthlyReports.map((x) => x.count),
                        1,
                      )

                      return (
                        <div
                          key={row.month}
                          className="grid grid-cols-[5rem_1fr_2rem] gap-2 items-center text-xs"
                        >
                          <span className="text-muted">{row.month}</span>
                          <div className="h-2 bg-surface-2 rounded">
                            <div
                              className="h-full bg-info rounded"
                              style={{ width: `${(row.count / max) * 100}%` }}
                            />
                          </div>
                          <span className="text-body text-right">
                            {row.count}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="mt-5 text-sm text-muted">
                    No reports in this creation date range.
                  </p>
                )}
              </div>
              <div className="p-5 rounded-2xl bg-surface border border-line">
                <h3 className="font-bold text-heading">
                  Successful handovers by month
                </h3>
                <p className="text-xs text-muted mt-1">
                  Grouped by occurred_at, the persisted handover event time.
                </p>
                {data.monthlyRecoveries.length ? (
                  <div className="mt-4 space-y-2">
                    {data.monthlyRecoveries.map((row) => {
                      const max = Math.max(
                        ...data.monthlyRecoveries.map((x) => x.count),
                        1,
                      )

                      return (
                        <div
                          key={row.month}
                          className="grid grid-cols-[5rem_1fr_2rem] gap-2 items-center text-xs"
                        >
                          <span className="text-muted">{row.month}</span>
                          <div className="h-2 bg-surface-2 rounded">
                            <div
                              className="h-full bg-accent-fg rounded"
                              style={{ width: `${(row.count / max) * 100}%` }}
                            />
                          </div>
                          <span className="text-body text-right">
                            {row.count}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="mt-5 text-sm text-muted">
                    No persisted handovers in this event period.
                  </p>
                )}
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-warning/10 border border-warning/30">
              <h3 className="font-bold text-warning">Historical coverage</h3>
              <p className="mt-1 text-xs text-warning/70">
                Recovery counts, trends, and cohort rates are incomplete for
                handovers before item.handed_over events began being recorded.
                The all-time recovery rate is the distinct approved report
                cohort items with at least one persisted handover event at any
                time, divided by all distinct approved report items in the
                selected report-created date range. The selected handover event
                date range filters counts and trends, but does not filter this
                all-time rate. Approved claims are excluded.
              </p>
            </div>
          </>
        )
      )}
    </section>
  )
}
