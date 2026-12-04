import React, { useEffect, useState } from 'react'
import type { Claim, Item, User } from '../../types'
import { fetchAdminAuditLogs, type AuditLogEntry } from '../../lib/adminAuditAnalytics'
import StatCard from '../common/StatCard'
import StatusBadge from '../common/StatusBadge'
import CategoryBadge from '../common/CategoryBadge'
import Button from '../common/Button'
import {
  ShieldAlert,
  ClipboardList,
  Vault,
  Trash2,
  Clock,
  ArrowRight,
  AlertTriangle,
  FileText,
  UserCheck,
} from 'lucide-react'

function auditMetadataText(metadata: Record<string, unknown>): string {
  const previous = typeof metadata.previous_status === 'string' ? metadata.previous_status : metadata.from
  const next = typeof metadata.new_status === 'string' ? metadata.new_status : metadata.to
  if (typeof previous === 'string' && typeof next === 'string') return previous + ' -> ' + next
  return typeof metadata.report_type === 'string' ? metadata.report_type : 'Record submitted'
}
export interface AdminOverviewProps {
  claims: Claim[]
  items: Item[]
  user: User
  onNavigateToAudit: () => void
  onNavigateToQueue: () => void
  onNavigateToVault: () => void
  onNavigateToDisposal: () => void
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  claims,
  items,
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
    fetchAdminAuditLogs(user).then((rows) => {
      if (active) setAuditLogs(rows.slice(0, 5))
    }).catch(() => {
      if (active) setAuditError(true)
    }).finally(() => {
      if (active) setAuditLoading(false)
    })
    return () => { active = false }
  }, [user])

  const pendingClaims = claims.filter((c) => c.status === 'Under Review' || c.status === 'Proof Requested')
  const vaultItems = items.filter((i) => i.status === 'In Vault')
  const urgentCatAClaims = claims.filter((c) => c.categoryCode === 'A' && c.status === 'Under Review')

  return (
    <div className="p-6 sm:p-8 space-y-8 text-left">
      {/* High Alert Banner for Cat A Urgent Triage */}
      {urgentCatAClaims.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-950/70 border border-rose-500/50 text-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg shadow-rose-950/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-900/60 border border-rose-500/40 text-rose-300 flex items-center justify-center shrink-0">
              <ShieldAlert size={20} />
            </div>
            <div>
              <strong className="text-sm font-bold text-white block">
                {urgentCatAClaims.length} Urgent High-Value (Cat A) Claims Requiring Physical ID Match
              </strong>
              <p className="text-xs text-rose-300/90 mt-0.5">
                Wallets, vehicle keys, and government/college IDs in Admin Vault require strict claimant verification.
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
          label="Pending Verification Queue"
          value={pendingClaims.length}
          note={pendingClaims.length + " claims awaiting review"}
          icon={ClipboardList}
          tone="amber"
          onClick={onNavigateToQueue}
        />
        <StatCard
          label="Secured in Central Vault"
          value={vaultItems.length}
          note="Bins active across Vault 1 & 2"
          icon={Vault}
          tone="blue"
          onClick={onNavigateToVault}
        />
        <StatCard
          label="Perishables / Retention Overdue"
          value="2"
          note="Category E 24h timer alert"
          icon={Trash2}
          tone="teal"
          onClick={onNavigateToDisposal}
        />
        <StatCard
          label="Recovery tracking"
          value="Pending"
          note="Awaiting persisted collection events"
          icon={Clock}
          tone="emerald"
        />
      </div>

      {/* Main 2-Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending Claims Triage (Left 7 Cols) */}
        <div className="lg:col-span-7 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Priority Claims Awaiting Action
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Verify serial numbers, ID matches, and evidence before authorizing vault release
              </p>
            </div>
            <Button variant="ghost" size="sm" iconRight={ArrowRight} onClick={onNavigateToQueue}>
              View All
            </Button>
          </div>

          <div className="space-y-3">
            {pendingClaims.slice(0, 4).map((claim) => (
              <div
                key={claim.id}
                onClick={onNavigateToQueue}
                className="p-3.5 rounded-xl bg-zinc-950/80 hover:bg-zinc-850 border border-zinc-800/80 hover:border-zinc-700 transition-all cursor-pointer flex items-center justify-between gap-3 group"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-zinc-200 group-hover:text-teal-400 truncate">
                      {claim.itemTitle}
                    </h4>
                    <CategoryBadge categoryCode={claim.categoryCode} size="sm" showLabel={false} />
                  </div>
                  <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                    <span className="truncate">{claim.claimantName} ({claim.claimantEmail})</span>
                    <span className="font-mono text-zinc-500 text-[11px]">{claim.id}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <StatusBadge status={claim.status} />
                  <ArrowRight size={14} className="text-zinc-600 group-hover:text-teal-400 transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Proctor Audit Feed (Right 5 Cols) */}
        <div className="lg:col-span-5 bg-zinc-900/70 border border-zinc-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Recent Security Audit Feed
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">Persisted report and claim events</p>
            </div>
            <div className="flex items-center gap-2"><FileText size={18} className="text-teal-400" /><Button variant="ghost" size="sm" iconRight={ArrowRight} onClick={onNavigateToAudit}>View All</Button></div>
          </div>

          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {auditLoading ? <p className="text-xs text-zinc-500">Loading audit history...</p> : auditError ? <p role="alert" className="text-xs text-rose-300">Audit history could not be loaded.</p> : auditLogs.length === 0 ? <p className="text-xs text-zinc-500">No recorded events yet.</p> : auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/70 space-y-1 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-zinc-200">{log.eventType === "item.handed_over" ? "Item handed over" : log.eventType === "item.vault_checked_in" ? "Item checked into vault" : log.eventType.replace(/\./g, " ")}</span>
                  <span className="font-mono text-[10px] text-zinc-500">{new Date(log.occurredAt).toLocaleString()}</span>
                </div>
                <p className="text-zinc-400 text-[11px] leading-relaxed">{auditMetadataText(log.metadata)}</p>
                <div className="flex items-center justify-between pt-1 border-t border-zinc-800/60 text-[10px] text-zinc-500 font-mono">
                  <span>Target: {log.entityType + " / " + log.entityId.slice(0, 8)}</span>
                  <span>Staff: {log.actorId ? log.actorId.slice(0, 8) : "System"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminOverview
