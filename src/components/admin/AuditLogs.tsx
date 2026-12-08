import React, { useEffect, useState } from "react"

import type { User } from "../../types"

import {
  fetchAdminAuditLogs,
  type AuditEventType,
  type AuditLogEntry,
} from "../../lib/adminAuditAnalytics"

import Button from "../common/Button"

const eventLabels: Record<AuditEventType, string> = {
  "item.report_submitted": "Report submitted",

  "item.report_approved": "Report approved",

  "item.report_rejected": "Report rejected",

  "item.vault_checked_in": "Item checked into vault",

  "item.handed_over": "Item handed over",

  "item.disposed": "Item disposed",

  "claim.submitted": "Claim submitted",

  "claim.approved": "Claim approved",

  "claim.rejected": "Claim rejected",
}

function statusDescription(metadata: Record<string, unknown>): string {
  const previous =
    typeof metadata.previous_status === "string"
      ? metadata.previous_status
      : metadata.from

  const next =
    typeof metadata.new_status === "string" ? metadata.new_status : metadata.to

  if (typeof previous === "string" && typeof next === "string") {
    const claim =
      typeof metadata.claim_id === "string"
        ? " (claim " + metadata.claim_id.slice(0, 8) + ")"
        : ""

    const disposal =
      typeof metadata.disposal_record_id === "string"
        ? " (disposal " + metadata.disposal_record_id.slice(0, 8) + ")"
        : ""

    const method =
      typeof metadata.disposal_method === "string"
        ? " · " + metadata.disposal_method
        : ""

    return previous + " -> " + next + claim + disposal + method
  }

  return typeof metadata.report_type === "string" ? metadata.report_type : "-"
}

export default function AuditLogs({
  user,
  refreshToken = 0,
}: {
  user: User
  refreshToken?: number
}) {
  const [logs, setLogs] = useState<AuditLogEntry[]>([])

  const [loading, setLoading] = useState(true)

  const [error, setError] = useState<string | null>(null)

  const [eventFilter, setEventFilter] = useState("all")

  const [from, setFrom] = useState("")

  const [to, setTo] = useState("")

  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true

    setLoading(true)

    setError(null)

    fetchAdminAuditLogs(user, {
      eventType:
        eventFilter === "all" ? undefined : eventFilter as AuditEventType,

      from,

      to,
    })
      .then((rows) => {
        if (active) setLogs(rows)
      })
      .catch((cause: unknown) => {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : "Could not load audit history.",
          )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [user, eventFilter, from, to, retry, refreshToken])

  return (
    <section className="mx-auto w-full max-w-[1440px] space-y-6 p-4 text-left sm:p-6 lg:p-8">
      <header className="pb-4 border-b border-line">
        <span className="text-sm font-medium text-accent-fg">
          Recorded activity
        </span>
        <h2 className="text-xl sm:text-2xl font-semibold text-heading mt-1">
          Audit Logs
        </h2>
        <p className="text-xs text-muted mt-1">
          Database recorded report, claim, vault check-in, and handover events.
          Personal claim details are not included.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-surface border border-line rounded-2xl">
        <label className="text-xs text-muted">
          Event
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl bg-page border border-line text-heading"
          >
            <option value="all">All events</option>
            {Object.entries(eventLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-muted">
          From
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl bg-page border border-line text-heading"
          />
        </label>
        <label className="text-xs text-muted">
          To
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl bg-page border border-line text-heading"
          />
        </label>
      </div>

      <div className="bg-surface border border-line rounded-2xl overflow-hidden">
        {loading ? (
          <p role="status" className="p-10 text-center text-muted">
            Loading audit history...
          </p>
        ) : error ? (
          <div className="p-10 text-center">
            <p role="alert" className="text-danger mb-3">
              {error}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRetry((value) => value + 1)}
            >
              Retry
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-body">
              <thead className="bg-page text-muted uppercase text-[10px]">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Event</th>
                  <th className="p-3">Actor ID</th>
                  <th className="p-3">Record</th>
                  <th className="p-3">Status and claim reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="p-3 whitespace-nowrap">
                      {new Date(log.occurredAt).toLocaleString()}
                    </td>
                    <td className="p-3">{eventLabels[log.eventType]}</td>
                    <td className="p-3 font-mono">
                      {log.actorId ? log.actorId.slice(0, 8) : "System"}
                    </td>
                    <td className="p-3 font-mono">
                      {log.entityType} / {log.entityId.slice(0, 8)}
                    </td>
                    <td className="p-3">{statusDescription(log.metadata)}</td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-10 text-center text-muted">
                      No events match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="text-[11px] text-muted">
        Showing up to 500 matching events. Audit history is read-only.
      </p>
    </section>
  )
}
