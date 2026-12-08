import React, { useMemo, useState } from "react"

import type {
  AdminItemReport,
  ItemReportStatus,
  ItemReportType,
} from "../../lib/itemReports"

import Button from "../common/Button"

import Modal from "../common/Modal"

import CategoryBadge from "../common/CategoryBadge"

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileCheck2,
  XCircle,
} from "lucide-react"

export interface ItemReportsQueueProps {
  reports: AdminItemReport[]

  loading: boolean

  error: string | null

  onRetry: () => void

  onDecision: (
    reportId: string,

    verificationStatus: Exclude<ItemReportStatus, "pending">,
  ) => Promise<void>
}

const formatSubmissionDate = (value: string) => {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",

    timeStyle: "short",
  }).format(date)
}

const statusStyles: Record<ItemReportStatus, string> = {
  pending: "bg-warning/10 text-warning border-warning/30",

  approved: "bg-success/10 text-success border-success/30",

  rejected: "bg-danger/10 text-danger border-danger/30",
}

export const ItemReportsQueue: React.FC<ItemReportsQueueProps> = ({
  reports,

  loading,

  error,

  onRetry,

  onDecision,
}) => {
  const [typeFilter, setTypeFilter] = useState<"All" | ItemReportType>("All")

  const [statusFilter, setStatusFilter] = useState<"All" | ItemReportStatus>(
    "pending",
  )

  const [rejectTarget, setRejectTarget] = useState<AdminItemReport | null>(null)

  const [savingId, setSavingId] = useState<string | null>(null)

  const [actionError, setActionError] = useState<string | null>(null)

  const [actionSuccess, setActionSuccess] = useState<string | null>(null)

  const filteredReports = useMemo(
    () =>
      reports.filter(
        (report) =>
          (typeFilter === "All" || report.type === typeFilter) &&
          (statusFilter === "All" ||
            report.verificationStatus === statusFilter),
      ),
    [reports, statusFilter, typeFilter],
  )

  const handleDecision = async (
    report: AdminItemReport,

    nextStatus: Exclude<ItemReportStatus, "pending">,
  ) => {
    setSavingId(report.id)

    setActionError(null)

    setActionSuccess(null)

    try {
      await onDecision(report.id, nextStatus)

      setActionSuccess(`Report “${report.title}” ${nextStatus}.`)

      if (nextStatus === "rejected") setRejectTarget(null)
    } catch (decisionError) {
      setActionError(
        decisionError instanceof Error
          ? decisionError.message
          : "The verification decision could not be saved. Please try again.",
      )
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 p-4 text-left sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div>
          <span className="text-sm font-medium text-accent-fg">
            Student reports
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold text-heading tracking-tight mt-0.5">
            Item Reports
          </h2>
          <p className="text-xs text-muted mt-1">
            Review lost and found reports before they appear in student
            browsing.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs text-body">
          <FileCheck2 size={15} className="text-accent-fg" />
          {
            reports.filter((report) => report.verificationStatus === "pending")
              .length
          }{" "}
          pending
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-surface border border-line rounded-2xl">
        <label className="text-[11px] font-semibold text-muted">
          Report type
          <select
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(event.target.value as "All" | ItemReportType)
            }
            className="mt-1 block w-full px-3 py-2 rounded-xl bg-page border border-line text-heading text-sm focus:outline-none focus:border-accent-fg"
          >
            <option value="All">All types</option>
            <option value="Lost">Lost</option>
            <option value="Found">Found</option>
          </select>
        </label>
        <label className="text-[11px] font-semibold text-muted">
          Verification status
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as "All" | ItemReportStatus)
            }
            className="mt-1 block w-full px-3 py-2 rounded-xl bg-page border border-line text-heading text-sm focus:outline-none focus:border-accent-fg"
          >
            <option value="All">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
      </div>

      {actionError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs flex items-start gap-2.5"
        >
          <AlertTriangle size={15} className="text-danger shrink-0 mt-0.5" />
          <span>{actionError}</span>
        </div>
      )}
      {actionSuccess && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-success/10 border border-success/30 text-success text-xs flex items-start gap-2.5"
        >
          <CheckCircle2 size={15} className="text-success shrink-0 mt-0.5" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {loading ? (
        <div
          className="p-12 text-center bg-surface border border-line rounded-2xl"
          role="status"
        >
          <Clock size={22} className="text-accent-fg mx-auto mb-3 " />
          <p className="text-sm font-semibold text-body">
            Loading item reports…
          </p>
        </div>
      ) : error ? (
        <div
          className="p-8 text-center bg-surface border border-danger/30 rounded-2xl space-y-3"
          role="alert"
        >
          <AlertCircle size={22} className="text-danger mx-auto" />
          <p className="text-sm font-semibold text-heading">
            Could not load item reports
          </p>
          <p className="text-xs text-muted max-w-xl mx-auto">{error}</p>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      ) : reports.length === 0 ? (
        <div className="p-12 text-center bg-surface border border-line rounded-2xl space-y-3">
          <FileCheck2 size={22} className="text-muted mx-auto" />
          <p className="text-sm font-semibold text-body">
            No lost or found reports are available.
          </p>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="p-12 text-center bg-surface border border-line rounded-2xl space-y-3">
          <p className="text-sm font-semibold text-body">
            No reports match these filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map((report) => (
            <article
              key={report.id}
              className="bg-surface border border-line rounded-2xl p-5 sm:p-6 shadow-card space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-line">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-heading">
                      {report.title}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${
                        report.type === "Lost"
                          ? "bg-warning/10 text-warning border-warning/30"
                          : "bg-accent/10 text-accent-fg border-accent-fg/30"
                      }`}
                    >
                      {report.type} report
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${statusStyles[report.verificationStatus]}`}
                    >
                      {report.verificationStatus}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-muted">
                    Report ID: {report.id}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-heading">
                    {report.category}
                  </span>
                  <CategoryBadge categoryCode={report.categoryCode} size="sm" />
                  <span className="text-[10px] text-muted">
                    Code {report.categoryCode}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wide text-muted">
                    Description
                  </span>
                  <p className="mt-1 text-heading whitespace-pre-wrap">
                    {report.description || "No description provided."}
                  </p>
                </div>
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wide text-muted">
                      Location
                    </span>
                    <p className="mt-1 text-heading">{report.location}</p>
                  </div>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    {report.parentBlock && (
                      <p>
                        <span className="text-muted">Block: </span>
                        <span className="text-heading">
                          {report.parentBlock}
                        </span>
                      </p>
                    )}
                    {report.floor && (
                      <p>
                        <span className="text-muted">Floor: </span>
                        <span className="text-heading">{report.floor}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-line">
                <p className="text-[11px] text-muted">
                  Submitted {formatSubmissionDate(report.createdAt)}
                </p>
                {report.verificationStatus === "pending" && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      icon={CheckCircle2}
                      loading={savingId === report.id}
                      disabled={savingId !== null}
                      onClick={() => void handleDecision(report, "approved")}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      icon={XCircle}
                      disabled={savingId !== null}
                      onClick={() => {
                        setActionError(null)

                        setActionSuccess(null)

                        setRejectTarget(report)
                      }}
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {rejectTarget && (
        <Modal
          isOpen={true}
          onClose={() => {
            if (!savingId) setRejectTarget(null)
          }}
          title="Reject item report?"
          subtitle={rejectTarget.title}
          maxWidth="md"
        >
          <div className="space-y-5 text-left">
            <p className="text-sm text-body">
              This will mark the report as rejected. You can’t approve or reject
              it again from this queue.
            </p>
            <div className="flex items-center justify-between pt-3 border-t border-line">
              <Button
                variant="ghost"
                disabled={savingId !== null}
                onClick={() => setRejectTarget(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                loading={savingId === rejectTarget.id}
                disabled={savingId !== null}
                onClick={() => void handleDecision(rejectTarget, "rejected")}
              >
                Confirm Rejection
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default ItemReportsQueue
