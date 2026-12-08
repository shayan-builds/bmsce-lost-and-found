import React, { useState } from "react"

import type { Claim, ItemCategoryCode } from "../../types"

import type { ClaimDecision } from "../../lib/claims"

import StatusBadge from "../common/StatusBadge"

import CategoryBadge from "../common/CategoryBadge"

import Button from "../common/Button"

import Modal from "../common/Modal"

import { CheckCircle2, XCircle, Eye, Search, AlertTriangle } from "lucide-react"

export interface VerificationQueueProps {
  claims: Claim[]

  loading: boolean

  error: string | null

  onRetry: () => void

  onUpdateClaimDecision: (
    claimId: string,

    decision: ClaimDecision,

    rejectionReason?: string,
  ) => Promise<void>
}

const categories: ItemCategoryCode[] = ["A", "B", "C", "D", "E"]

export const VerificationQueue: React.FC<VerificationQueueProps> = ({
  claims,

  loading,

  error,

  onRetry,

  onUpdateClaimDecision,
}) => {
  const [filterCategory, setFilterCategory] = useState("All")

  const [filterPriority, setFilterPriority] = useState("All")

  const [searchQuery, setSearchQuery] = useState("")

  const [activeClaim, setActiveClaim] = useState<Claim | null>(null)

  const [rejectModalOpen, setRejectModalOpen] = useState(false)

  const [rejectionReason, setRejectionReason] = useState("")

  const [rejectionValidationError, setRejectionValidationError] =
    useState<string | null>(null)

  const [actionError, setActionError] = useState<string | null>(null)

  const [savingClaimId, setSavingClaimId] = useState<string | null>(null)

  const query = searchQuery.toLowerCase().trim()

  const filteredClaims = claims.filter((claim) => {
    const searchable = [
      claim.claimantEmail,
      claim.claimantName,
      claim.itemTitle,
      claim.id,
    ]

      .join(" ")

      .toLowerCase()

    const matchesSearch = !query || searchable.includes(query)

    const matchesCategory =
      filterCategory === "All" || claim.categoryCode === filterCategory

    const matchesPriority =
      filterPriority === "All" || claim.priority === filterPriority

    return matchesSearch && matchesCategory && matchesPriority
  })

  const canDecide = (claim: Claim) =>
    claim.status === "Submitted" ||
    claim.status === "Under Review" ||
    claim.status === "Proof Requested"

  const persistDecision = async (
    claim: Claim,

    decision: ClaimDecision,

    reason?: string,
  ): Promise<boolean> => {
    setActionError(null)

    setSavingClaimId(claim.id)

    try {
      await onUpdateClaimDecision(claim.id, decision, reason)

      return true
    } catch (decisionError) {
      setActionError(
        decisionError instanceof Error
          ? decisionError.message
          : `Could not ${decision.toLowerCase()} the claim. Please try again.`,
      )

      return false
    } finally {
      setSavingClaimId(null)
    }
  }

  const handleApprove = async (claim: Claim) => {
    if (
      (await persistDecision(claim, "Approved")) &&
      activeClaim?.id === claim.id
    ) {
      setActiveClaim(null)
    }
  }

  const openRejectDialog = (claim: Claim) => {
    setActiveClaim(claim)

    setRejectionReason("")

    setRejectionValidationError(null)

    setRejectModalOpen(true)
  }

  const handleConfirmReject = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    const trimmedReason = rejectionReason.trim()

    if (!trimmedReason) {
      setRejectionValidationError("Enter a reason before confirming rejection.")

      return
    }

    if (!activeClaim) return

    setRejectionValidationError(null)

    if (await persistDecision(activeClaim, "Rejected", trimmedReason)) {
      setRejectModalOpen(false)

      setActiveClaim(null)

      setRejectionReason("")
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 p-4 text-left sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div>
          <span className="text-sm font-medium text-accent-fg">Claims</span>
          <h2 className="text-xl sm:text-2xl font-semibold text-heading tracking-tight mt-0.5">
            Claim verification
          </h2>
          <p className="text-xs text-muted mt-1">
            Review claimant answers and proof before approving or rejecting a
            claim.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 bg-surface border border-line rounded-2xl">
        <div className="sm:col-span-6 relative flex items-center">
          <Search
            size={16}
            className="absolute left-3.5 text-muted pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search by claimant, item, or Claim ID..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-page border border-line text-heading placeholder-muted text-xs sm:text-sm focus:outline-none focus:border-accent-fg"
          />
        </div>
        <div className="sm:col-span-3">
          <select
            value={filterCategory}
            onChange={(event) => setFilterCategory(event.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-page border border-line text-heading text-xs sm:text-sm focus:outline-none focus:border-accent-fg"
          >
            <option value="All">All Categories (A-E)</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                Category {category}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <select
            value={filterPriority}
            onChange={(event) => setFilterPriority(event.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-page border border-line text-heading text-xs sm:text-sm focus:outline-none focus:border-accent-fg"
          >
            <option value="All">All Priorities</option>
            <option value="Urgent">Urgent Priority</option>
            <option value="High">High Priority</option>
            <option value="Normal">Normal Priority</option>
          </select>
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs flex items-center gap-2.5"
        >
          <AlertTriangle size={15} className="text-danger shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="bg-surface border border-line rounded-2xl overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-body">
            <thead className="bg-page text-muted font-medium text-[10px] border-b border-line">
              <tr>
                <th className="py-3.5 px-4">Claim ID &amp; Item</th>
                <th className="py-3.5 px-4">Claimant</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-muted"
                    role="status"
                  >
                    Loading submitted claims…
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center">
                    <p role="alert" className="text-danger mb-3">
                      {error}
                    </p>
                    <Button variant="outline" size="sm" onClick={onRetry}>
                      Retry loading claims
                    </Button>
                  </td>
                </tr>
              ) : claims.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted">
                    There are no submitted claims to review.
                  </td>
                </tr>
              ) : filteredClaims.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-muted">
                    No claims match the current filters.
                  </td>
                </tr>
              ) : (
                filteredClaims.map((claim) => (
                  <tr
                    key={claim.id}
                    className="hover:bg-surface-2 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <strong className="text-heading block font-semibold text-xs">
                        {claim.itemTitle}
                      </strong>
                      <span className="font-mono text-[10px] text-muted">
                        {claim.id} · Ref: {claim.itemId}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-heading font-bold block">
                        {claim.claimantName}
                      </span>
                      {claim.claimantEmail && (
                        <span className="font-mono text-[11px] text-accent-fg">
                          {claim.claimantEmail}
                        </span>
                      )}
                      {claim.claimantUsn && (
                        <span className="text-[10px] text-muted block font-mono">
                          USN: {claim.claimantUsn}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <CategoryBadge
                        categoryCode={claim.categoryCode}
                        size="sm"
                      />
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                          claim.priority === "Urgent"
                            ? "bg-danger/10 text-danger border-danger/30"
                            : claim.priority === "High"
                              ? "bg-warning/10 text-warning border-warning/30"
                              : "bg-surface-2 text-body border-line-strong"
                        }`}
                      >
                        {claim.priority}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={claim.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Eye}
                          onClick={() => setActiveClaim(claim)}
                        >
                          Review
                        </Button>
                        {canDecide(claim) && (
                          <>
                            <Button
                              variant="primary"
                              size="sm"
                              icon={CheckCircle2}
                              loading={savingClaimId === claim.id}
                              disabled={savingClaimId !== null}
                              onClick={() => void handleApprove(claim)}
                            >
                              Approve
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              icon={XCircle}
                              disabled={savingClaimId !== null}
                              onClick={() => openRejectDialog(claim)}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {activeClaim && !rejectModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setActiveClaim(null)}
          title={`Triage File: ${activeClaim.id}`}
          subtitle={`Item: ${activeClaim.itemTitle}`}
          maxWidth="2xl"
        >
          <div className="space-y-4 text-left text-xs">
            <div className="p-3.5 rounded-xl bg-surface border border-line flex items-center justify-between">
              <div>
                <span className="text-muted block">Claimant Account:</span>
                <strong className="text-heading text-sm">
                  {activeClaim.claimantName}
                </strong>
                {activeClaim.claimantEmail && (
                  <span className="text-body block">
                    {activeClaim.claimantEmail}
                  </span>
                )}
                {activeClaim.claimantUsn && (
                  <span className="text-accent-fg font-mono block text-xs mt-0.5">
                    USN: {activeClaim.claimantUsn}
                  </span>
                )}
              </div>
              <CategoryBadge
                categoryCode={activeClaim.categoryCode}
                size="md"
              />
            </div>
            <div className="space-y-2.5">
              <h4 className="font-bold text-muted font-medium text-[11px]">
                Claimant Answers &amp; Text Proof:
              </h4>
              {activeClaim.answers.map((answer, index) => (
                <div
                  key={index}
                  className="p-3 rounded-xl bg-surface-2 border border-line"
                >
                  <p className="text-muted font-semibold mb-1">
                    {answer.question}
                  </p>
                  <p className="text-heading text-sm font-medium">
                    {answer.answer}
                  </p>
                </div>
              ))}
              {activeClaim.serialOrInvoiceProof && (
                <div className="p-3 rounded-xl bg-surface-2 border border-line">
                  <p className="text-muted font-semibold mb-1">Text proof:</p>
                  <p className="text-accent-fg font-mono text-sm">
                    {activeClaim.serialOrInvoiceProof}
                  </p>
                </div>
              )}
              {activeClaim.rejectionReason && (
                <div className="p-3 rounded-xl bg-danger/10 border border-danger/30">
                  <p className="text-danger font-semibold mb-1">
                    Rejection reason
                  </p>
                  <p className="text-heading">{activeClaim.rejectionReason}</p>
                </div>
              )}
            </div>
            <div className="pt-3 border-t border-line flex items-center justify-between">
              <Button variant="ghost" onClick={() => setActiveClaim(null)}>
                Close
              </Button>
              {canDecide(activeClaim) && (
                <Button
                  variant="primary"
                  loading={savingClaimId === activeClaim.id}
                  disabled={savingClaimId !== null}
                  onClick={() => void handleApprove(activeClaim)}
                >
                  Approve Claim
                </Button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {rejectModalOpen && activeClaim && (
        <Modal
          isOpen={true}
          onClose={() => {
            if (savingClaimId) return

            setRejectModalOpen(false)

            setActiveClaim(null)

            setRejectionReason("")

            setRejectionValidationError(null)
          }}
          title="Reject Claim with Reason"
          subtitle={`Claim ID: ${activeClaim.id}`}
          maxWidth="md"
        >
          <form
            onSubmit={(event) => void handleConfirmReject(event)}
            className="space-y-4 text-left"
          >
            <div>
              <label
                htmlFor="claim-rejection-reason"
                className="block text-xs font-semibold text-body mb-1.5"
              >
                Rejection reason (required):
              </label>
              <textarea
                id="claim-rejection-reason"
                required
                rows={3}
                value={rejectionReason}
                onChange={(event) => {
                  setRejectionReason(event.target.value)

                  if (event.target.value.trim())
                    setRejectionValidationError(null)
                }}
                placeholder="Explain what did not match during verification..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-page border border-line text-heading text-xs focus:outline-none focus:border-danger"
              />
              {rejectionValidationError && (
                <p role="alert" className="mt-1.5 text-xs text-danger">
                  {rejectionValidationError}
                </p>
              )}
            </div>
            <div className="flex items-center justify-between pt-2">
              <Button
                variant="ghost"
                disabled={savingClaimId !== null}
                onClick={() => {
                  setRejectModalOpen(false)

                  setActiveClaim(null)

                  setRejectionReason("")
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                type="submit"
                loading={savingClaimId === activeClaim.id}
              >
                Confirm Rejection
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

export default VerificationQueue
