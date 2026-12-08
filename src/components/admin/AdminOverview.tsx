import React, { useEffect, useState } from "react"

import type { Claim, DisposalRecord, Item, User } from "../../types"

import {
  fetchAdminAuditLogs,
  type AuditLogEntry,
} from "../../lib/adminAuditAnalytics"

import StatCard from "../common/StatCard"

import StatusBadge from "../common/StatusBadge"

import CategoryBadge from "../common/CategoryBadge"

import Button from "../common/Button"

import {
  AlertTriangle,
  ClipboardList,
  Vault,
  Trash2,
  PackageCheck,
  ArrowRight,
  FileText,
} from "lucide-react"

function auditMetadataText(metadata: Record<string, unknown>): string {
  const previous =
    typeof metadata.previous_status === "string"
      ? metadata.previous_status
      : metadata.from

  const next =
    typeof metadata.new_status === "string" ? metadata.new_status : metadata.to

  if (typeof previous === "string" && typeof next === "string")
    return previous + " -> " + next

  return typeof metadata.report_type === "string"
    ? metadata.report_type
    : "Record submitted"
}

export interface AdminOverviewProps {
  claims: Claim[]

  items: Item[]

  disposalRecords: DisposalRecord[]

  user: User

  onNavigateToAudit: () => void

  onNavigateToQueue: () => void

  onNavigateToVault: () => void

  onNavigateToDisposal: () => void
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  claims,

  items,

  disposalRecords,

  user,

  onNavigateToAudit,

  onNavigateToQueue,

  onNavigateToVault,

  onNavigateToDisposal,
}) => {
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([])

  const [auditLoading, setAuditLoading] = useState(true)

  const [auditError, setAuditError] = useState(false)

  useEffect(() => {
    let active = true

    fetchAdminAuditLogs(user)
      .then((rows) => {
        if (active) setAuditLogs(rows.slice(0, 5))
      })
      .catch(() => {
        if (active) setAuditError(true)
      })
      .finally(() => {
        if (active) setAuditLoading(false)
      })

    return () => {
      active = false
    }
  }, [user])

  const pendingClaims = claims.filter(
    (c) =>
      c.status === "Submitted" ||
      c.status === "Under Review" ||
      c.status === "Proof Requested",
  )

  const vaultItems = items.filter((i) => i.status === "In Vault")

  const urgentClaims = claims.filter(
    (claim) => claim.priority === "Urgent" && pendingClaims.includes(claim),
  )

  const overdueItems = disposalRecords.filter(
    (record) => record.status === "Overdue",
  )

  const collectedClaims = claims.filter((claim) => claim.status === "Collected")

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 p-4 text-left sm:p-6 lg:p-8">
      {urgentClaims.length > 0 && (
        <div className="flex flex-col gap-3 rounded-card border border-warning/30 bg-warning/10 p-4 text-warning sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-warning/30 bg-warning/10 text-warning">
              <AlertTriangle size={18} />
            </div>
            <div>
              <strong className="block text-sm font-semibold text-heading">
                {urgentClaims.length} urgent{" "}
                {urgentClaims.length === 1 ? "claim needs" : "claims need"}{" "}
                review
              </strong>
              <p className="mt-0.5 text-sm text-body">
                Review the submitted evidence before recording a decision.
              </p>
            </div>
          </div>
          <Button variant="danger" size="sm" onClick={onNavigateToQueue}>
            Triage Now
          </Button>
        </div>
      )}

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Claims awaiting review"
          value={pendingClaims.length}
          note="Submitted or under review"
          icon={ClipboardList}
          tone="amber"
          onClick={onNavigateToQueue}
        />
        <StatCard
          label="Items in vault"
          value={vaultItems.length}
          note="Current item records"
          icon={Vault}
          tone="blue"
          onClick={onNavigateToVault}
        />
        <StatCard
          label="Overdue disposal items"
          value={overdueItems.length}
          note="From the current disposal schedule"
          icon={Trash2}
          tone="amber"
          onClick={onNavigateToDisposal}
        />
        <StatCard
          label="Collected claims"
          value={collectedClaims.length}
          note="Claims marked as collected"
          icon={PackageCheck}
          tone="teal"
        />
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Pending Claims Triage (Left 7 Cols) */}
        <section className="space-y-4 rounded-card border border-line bg-surface p-4 sm:p-5 lg:col-span-7">
          <div className="flex items-center justify-between pb-3 border-b border-line">
            <div>
              <h2 className="text-base font-semibold text-heading">
                Claims awaiting action
              </h2>
              <p className="mt-1 text-sm text-muted">
                Review claimant details and submitted evidence
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              iconRight={ArrowRight}
              onClick={onNavigateToQueue}
            >
              View queue
            </Button>
          </div>

          <div className="space-y-3">
            {pendingClaims.slice(0, 4).map((claim) => (
              <button
                key={claim.id}
                type="button"
                onClick={onNavigateToQueue}
                className="group flex w-full items-center justify-between gap-3 rounded-control border border-line bg-page p-3 text-left transition-colors hover:border-line-strong hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-sm font-medium text-heading group-hover:text-accent-fg">
                      {claim.itemTitle}
                    </h3>
                    <CategoryBadge
                      categoryCode={claim.categoryCode}
                      size="sm"
                      showLabel={false}
                    />
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-muted">
                    <span className="truncate">
                      {claim.claimantName} ({claim.claimantEmail})
                    </span>
                    <span className="hidden truncate font-mono text-xs text-muted sm:inline">
                      {claim.id}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={claim.status} />
                  <ArrowRight
                    size={16}
                    className="text-muted transition-colors group-hover:text-accent-fg"
                  />
                </div>
              </button>
            ))}
            {pendingClaims.length === 0 && (
              <p className="rounded-control border border-line bg-page px-4 py-6 text-center text-sm text-muted">
                No claims are waiting for review.
              </p>
            )}
          </div>
        </section>

        {/* Live Proctor Audit Feed (Right 5 Cols) */}
        <section className="space-y-4 rounded-card border border-line bg-surface p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-center justify-between pb-3 border-b border-line">
            <div>
              <h2 className="text-base font-semibold text-heading">
                Recent activity
              </h2>
              <p className="mt-1 text-sm text-muted">
                Recorded report, claim and handover events
              </p>
            </div>
            <div className="flex items-center gap-2">
              <FileText
                size={18}
                className="text-accent-fg"
                aria-hidden="true"
              />
              <Button
                variant="ghost"
                size="sm"
                iconRight={ArrowRight}
                onClick={onNavigateToAudit}
              >
                View all
              </Button>
            </div>
          </div>

          <div className="max-h-[360px] space-y-2 overflow-y-auto pr-1">
            {auditLoading ? (
              <p className="text-xs text-muted">Loading audit history...</p>
            ) : auditError ? (
              <p role="alert" className="text-xs text-danger">
                Audit history could not be loaded.
              </p>
            ) : auditLogs.length === 0 ? (
              <p className="text-xs text-muted">No recorded events yet.</p>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="space-y-2 rounded-control border border-line bg-page p-3 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-heading">
                      {log.eventType === "item.handed_over"
                        ? "Item handed over"
                        : log.eventType === "item.vault_checked_in"
                          ? "Item checked into vault"
                          : log.eventType.replace(/\./g, " ")}
                    </span>
                    <span className="font-mono text-xs text-muted">
                      {new Date(log.occurredAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-body">
                    {auditMetadataText(log.metadata)}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 text-xs text-muted">
                    <span>
                      Target:{" "}
                      {log.entityType + " / " + log.entityId.slice(0, 8)}
                    </span>
                    <span>
                      Staff: {log.actorId ? log.actorId.slice(0, 8) : "System"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default AdminOverview
