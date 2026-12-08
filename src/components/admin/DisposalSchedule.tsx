import React, { useState } from "react"

import { DisposalRecord } from "../../types"

import type { DisposalMethod } from "../../lib/disposals"

import StatusBadge from "../common/StatusBadge"

import CategoryBadge from "../common/CategoryBadge"

import Button from "../common/Button"

import Modal from "../common/Modal"

import {
  Trash2,
  AlertTriangle,
  Clock,
  CheckCircle2,
  HeartHandshake,
  Recycle,
  ShieldAlert,
} from "lucide-react"

export interface DisposalScheduleProps {
  disposalRecords: DisposalRecord[]

  loading: boolean

  error: string | null

  onRetry: () => void

  onExecuteDisposal: (itemId: string, method: DisposalMethod) => Promise<void>
}

export const DisposalSchedule: React.FC<DisposalScheduleProps> = ({
  disposalRecords,

  loading,

  error,

  onRetry,

  onExecuteDisposal,
}) => {
  const [activeRecord, setActiveRecord] = useState<DisposalRecord | null>(null)

  const [selectedMethod, setSelectedMethod] = useState<DisposalMethod>(
    "Safe Waste Disposal",
  )

  const [saving, setSaving] = useState(false)

  const [actionError, setActionError] = useState<string | null>(null)

  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const handleConfirmDisposal = async () => {
    if (activeRecord && !saving) {
      setSaving(true)

      setActionError(null)

      setSuccessMessage(null)

      try {
        await onExecuteDisposal(activeRecord.itemId, selectedMethod)

        setSuccessMessage(
          `${activeRecord.itemTitle} was disposed successfully.`,
        )

        setActiveRecord(null)
      } catch (error) {
        setActionError(
          error instanceof Error
            ? error.message
            : "Could not execute disposal. Retry the operation.",
        )
      } finally {
        setSaving(false)
      }
    }
  }

  const approachingCount = disposalRecords.filter(
    (d) => d.status === "Approaching",
  ).length

  const overdueCount = disposalRecords.filter(
    (d) => d.status === "Overdue",
  ).length

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 p-4 text-left sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div>
          <span className="text-sm font-medium text-accent-fg">
            Campus item retention
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold text-heading tracking-tight mt-0.5">
            Disposal &amp; Retention Schedule
          </h2>
          <p className="text-xs text-muted mt-1">
            Review scheduled retention deadlines and record eligible disposal
            decisions.
          </p>
        </div>
      </div>

      {successMessage && (
        <p
          role="status"
          className="rounded-xl border border-success/30 bg-success/10 p-3 text-sm text-success"
        >
          {successMessage}
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger"
        >
          <p>{error}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="mt-3"
          >
            Retry loading
          </Button>
        </div>
      )}

      {/* Alert Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-warning/10 border border-warning/30 text-warning flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-warning/10 text-warning flex items-center justify-center font-bold">
              <Clock size={20} className="" />
            </div>
            <div>
              <strong className="text-sm font-bold text-heading block">
                {approachingCount} Items Approaching Deadline
              </strong>
              <p className="text-xs text-warning/90 mt-0.5">
                Items marked as approaching in the current schedule
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold bg-warning/10 px-2.5 py-1 rounded-full border border-warning/30">
            AMBER ALERT
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-danger/10 border border-danger/30 text-danger flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-danger/10 text-danger flex items-center justify-center font-bold">
              <AlertTriangle size={20} />
            </div>
            <div>
              <strong className="text-sm font-bold text-heading block">
                {overdueCount} Overdue Items for Safe Disposal
              </strong>
              <p className="text-xs text-danger/80 mt-0.5">
                Exceeded campus retention threshold
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold bg-danger/10 px-2.5 py-1 rounded-full border border-danger/30">
            RED ALERT
          </span>
        </div>
      </div>

      {/* Disposal Schedule Table */}
      <div className="bg-surface border border-line rounded-2xl overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-body">
            <thead className="bg-page text-muted font-medium text-[10px] border-b border-line">
              <tr>
                <th className="py-3.5 px-4">Item &amp; Schedule ID</th>
                <th className="py-3.5 px-4">Category Protocol</th>
                <th className="py-3.5 px-4">Logged Time</th>
                <th className="py-3.5 px-4">Mandatory Deadline</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-muted"
                    role="status"
                  >
                    Loading disposal schedule...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-muted">
                    The schedule could not be loaded.
                  </td>
                </tr>
              ) : disposalRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-muted">
                    No items are currently scheduled for disposal.
                  </td>
                </tr>
              ) : (
                disposalRecords.map((record) => (
                  <tr
                    key={record.id}
                    className="hover:bg-surface-2 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div>
                        <strong className="text-heading block font-semibold text-xs">
                          {record.itemTitle}
                        </strong>
                        <span className="font-mono text-[10px] text-muted">
                          {record.id} · Ref: {record.itemId}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <CategoryBadge
                          categoryCode={record.categoryCode}
                          size="sm"
                          showLabel={false}
                        />
                        <span className="text-body font-medium">
                          {record.categoryType}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-muted font-mono text-[11px]">
                      {record.reportedDate}
                    </td>

                    <td className="py-3.5 px-4">
                      <strong
                        className={`font-mono text-xs ${
                          record.status === "Overdue"
                            ? "text-danger font-bold"
                            : record.status === "Approaching"
                              ? "text-warning"
                              : "text-muted"
                        }`}
                      >
                        {record.disposalDeadline}
                      </strong>
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge status={record.status} />
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {record.status === "Disposed" ? (
                        <span className="text-[11px] text-muted font-mono">
                          Disposed ({record.disposalMethod})
                        </span>
                      ) : (
                        <Button
                          variant={
                            record.status === "Overdue" ? "danger" : "outline"
                          }
                          size="sm"
                          icon={Trash2}
                          onClick={() => {
                            setActiveRecord(record)

                            setSelectedMethod(
                              record.categoryType.includes("Perishable")
                                ? "Safe Waste Disposal"
                                : "Donation",
                            )

                            setActionError(null)
                          }}
                        >
                          Execute Disposal
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Execute Disposal Modal */}
      {activeRecord && (
        <Modal
          isOpen={true}
          onClose={() => setActiveRecord(null)}
          title="Execute Safe Campus Disposal"
          subtitle={`Item: ${activeRecord.itemTitle} (${activeRecord.id})`}
          maxWidth="md"
        >
          <div className="space-y-4 text-left text-xs">
            <div className="p-3.5 rounded-xl bg-page border border-line space-y-1">
              <span className="text-muted block">Item Protocol:</span>
              <strong className="text-heading block text-sm">
                {activeRecord.categoryType}
              </strong>
              <p className="text-muted text-[11px]">
                Deadline:{" "}
                <strong className="text-danger">
                  {activeRecord.disposalDeadline}
                </strong>
              </p>
            </div>

            <div>
              <label className="block font-semibold text-body mb-2">
                Authorized Disposal Method:
              </label>
              <div className="space-y-2">
                {[
                  {
                    id: "Safe Waste Disposal" as const,

                    title: "Safe Waste / Compost Disposal",

                    desc: "For food perishables, hygiene items, and bio-sensitive containers.",
                  },

                  {
                    id: "Donation" as const,

                    title: "Campus Charity Donation",

                    desc: "For unclaimed textbooks, apparel, and durable standard accessories.",
                  },

                  {
                    id: "Recycled" as const,

                    title: "Electronics / Materials Recycling",

                    desc: "E-waste recycling for degraded unrecoverable electronic peripherals.",
                  },
                ].map((m) => (
                  <label
                    key={m.id}
                    className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-colors ${
                      selectedMethod === m.id
                        ? "bg-surface border-accent-fg/60 text-heading"
                        : "bg-page border-line text-muted"
                    }`}
                  >
                    <input
                      type="radio"
                      name="disposalMethod"
                      checked={selectedMethod === m.id}
                      onChange={() => setSelectedMethod(m.id)}
                      className="mt-0.5 accent-accent-fg focus:ring-accent-fg"
                    />
                    <div>
                      <strong className="block text-heading">{m.title}</strong>
                      <span className="text-[11px] text-muted leading-tight block mt-0.5">
                        {m.desc}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-line flex items-center justify-between">
              {actionError && (
                <p role="alert" className="text-danger">
                  {actionError}
                </p>
              )}
              <Button
                variant="ghost"
                disabled={saving}
                onClick={() => setActiveRecord(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                disabled={saving}
                onClick={() => void handleConfirmDisposal()}
              >
                {saving ? "Saving disposal..." : "Confirm &amp; Log Disposal"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default DisposalSchedule
