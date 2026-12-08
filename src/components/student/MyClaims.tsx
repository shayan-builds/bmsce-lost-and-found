import React, { useState } from "react"

import { Claim, ClaimStatus } from "../../types"

import StatusBadge from "../common/StatusBadge"

import CategoryBadge from "../common/CategoryBadge"

import Button from "../common/Button"

import Modal from "../common/Modal"

import {
  ClipboardCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  Calendar,
  UserCheck,
  FileText,
  ShieldCheck,
  ArrowRight,
  Filter,
} from "lucide-react"

export interface MyClaimsProps {
  claims: Claim[]

  loading: boolean

  error: string | null

  onRetry: () => void

  onOpenReport: () => void
}

export const MyClaims: React.FC<MyClaimsProps> = ({
  claims,
  loading,
  error,
  onRetry,
  onOpenReport,
}) => {
  const [selectedTab, setSelectedTab] = useState<string>("All")

  const [activeClaimModal, setActiveClaimModal] = useState<Claim | null>(null)

  const tabs = [
    "All",
    "Under Review",
    "Action Required",
    "Approved",
    "Collected",
  ]

  const filteredClaims = claims.filter((claim) => {
    if (selectedTab === "All") return true

    if (selectedTab === "Under Review")
      return claim.status === "Under Review" || claim.status === "Submitted"

    if (selectedTab === "Action Required")
      return claim.status === "Proof Requested"

    if (selectedTab === "Approved")
      return (
        claim.status === "Approved" || claim.status === "Collection Scheduled"
      )

    if (selectedTab === "Collected") return claim.status === "Collected"

    return true
  })

  // Timeline Step Status Evaluator

  const getTimelineStepStatus = (
    claimStatus: ClaimStatus,
    stepIndex: number,
  ) => {
    // Steps: 0: Submitted, 1: Under Review, 2: Verification / Proof, 3: Approved / Scheduled, 4: Collected

    const statusRanks: Record<ClaimStatus, number> = {
      Submitted: 0,

      "Under Review": 1,

      "Proof Requested": 2,

      Approved: 3,

      "Collection Scheduled": 3,

      Collected: 4,

      Rejected: -1,
    }

    const currentRank = statusRanks[claimStatus]

    if (currentRank === -1) return "rejected"

    if (currentRank > stepIndex) return "completed"

    if (currentRank === stepIndex)
      return currentRank === 4 ? "completed" : "active"

    return "pending"
  }

  const timelineSteps = [
    { label: "Submitted", desc: "Claim logged" },

    { label: "Under Review", desc: "Admin review" },

    { label: "Evidence check", desc: "Ownership details reviewed" },

    { label: "Collection Scheduled", desc: "Campus collection" },

    { label: "Handover Completed", desc: "Item collected" },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-line">
        <div>
          <span className="text-xs font-semibold  text-accent-fg">
            Campus Verification Tracker
          </span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-heading tracking-tight mt-1">
            My Submitted Claims
          </h1>
          <p className="text-xs sm:text-sm text-body mt-1">
            Track claim review, collection details, and item handover.
          </p>
        </div>

        <Button variant="primary" icon={ClipboardCheck} onClick={onOpenReport}>
          File New Report
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-line">
        {tabs.map((tab) => {
          const isActive = selectedTab === tab

          return (
            <button
              key={tab}
              type="button"
              onClick={() => setSelectedTab(tab)}
              className={`px-4 py-2 rounded-card text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? "bg-surface-2 text-heading border border-line-strong shadow-sm"
                  : "text-body hover:text-heading hover:bg-surface"
              }`}
            >
              {tab}
            </button>
          )
        })}
      </div>

      {/* Claims List */}
      {loading ? (
        <div
          className="p-12 text-center bg-surface-2 border border-line rounded-card"
          role="status"
        >
          <Clock
            size={22}
            className="text-accent-fg mx-auto mb-3 animate-pulse"
          />
          <p className="text-sm font-semibold text-body">
            Loading your claims…
          </p>
        </div>
      ) : error ? (
        <div
          className="p-8 text-center bg-surface-2 border border-danger/30 rounded-card space-y-3"
          role="alert"
        >
          <AlertCircle size={22} className="text-danger mx-auto" />
          <p className="text-sm font-semibold text-heading">
            Could not load your claims
          </p>
          <p className="text-xs text-body max-w-xl mx-auto">{error}</p>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      ) : filteredClaims.length === 0 ? (
        <div className="p-12 text-center bg-surface-2 border border-line rounded-card space-y-3">
          <div className="w-12 h-12 rounded-full bg-surface-2 text-muted mx-auto flex items-center justify-center">
            <Filter size={20} />
          </div>
          <p className="text-sm font-semibold text-body">
            No claims match tab "{selectedTab}"
          </p>
          <p className="text-xs text-muted max-w-sm mx-auto">
            Browse campus items on the main hub and submit a claim with your
            proof to begin verification.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredClaims.map((claim) => (
            <div
              key={claim.id}
              className="bg-surface border border-line rounded-card p-5 sm:p-6 shadow-card  space-y-6"
            >
              {/* Claim Card Top Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-line">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-card bg-accent/10 border border-accent-fg/30 text-accent-fg flex items-center justify-center font-semibold text-xs">
                    <ClipboardCheck size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-heading">
                        {claim.itemTitle}
                      </h3>
                      <CategoryBadge
                        categoryCode={claim.categoryCode}
                        size="sm"
                      />
                    </div>
                    <span className="font-mono text-xs text-muted">
                      Claim ID:{" "}
                      <strong className="text-body">{claim.id}</strong> ·
                      Submitted {claim.submissionDate}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={claim.status} />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveClaimModal(claim)}
                  >
                    View Timeline
                  </Button>
                </div>
              </div>

              {/* Progress Timeline Tracker (Pillar 5 requirement) */}
              {claim.status === "Rejected" ? (
                <div className="flex items-start gap-3 rounded-control border border-danger/30 bg-danger/10 p-4 text-sm">
                  <AlertCircle
                    size={18}
                    className="mt-0.5 shrink-0 text-danger"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold text-heading">
                      This claim was not approved
                    </p>
                    {claim.rejectionReason && (
                      <p className="mt-1 text-body">{claim.rejectionReason}</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="pt-2">
                  <span className="text-xs font-semibold text-body  block mb-4">
                    Recovery Verification Progress Timeline:
                  </span>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 relative">
                    {timelineSteps.map((step, idx) => {
                      const status = getTimelineStepStatus(claim.status, idx)

                      const isCompleted = status === "completed"

                      const isActive = status === "active"

                      return (
                        <div
                          key={step.label}
                          className={`p-3 rounded-card border text-left transition-colors ${
                            isCompleted
                              ? "bg-accent/10 border-accent-fg/30 text-accent-fg"
                              : isActive
                                ? "bg-warning/10 border-warning/30 text-warning ring-1 ring-warning/30"
                                : "bg-page border-line text-muted"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-mono font-semibold">
                              0{idx + 1}
                            </span>
                            {isCompleted ? (
                              <CheckCircle2
                                size={13}
                                className="text-accent-fg"
                              />
                            ) : isActive ? (
                              <Clock size={13} className="text-warning" />
                            ) : (
                              <span className="w-2 h-2 rounded-full bg-surface-2" />
                            )}
                          </div>
                          <p
                            className={`text-xs font-semibold leading-tight ${
                              isCompleted
                                ? "text-accent-fg"
                                : isActive
                                  ? "text-heading"
                                  : "text-muted"
                            }`}
                          >
                            {step.label}
                          </p>
                          <span className="text-xs text-muted block mt-0.5">
                            {step.desc}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Collection Appointment Card (If Approved / Scheduled) */}
              {claim.collectionSchedule && (
                <div className="p-4 rounded-card bg-accent/10 border border-accent-fg/30 text-accent-fg space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-accent-fg ">
                    <CheckCircle2 size={15} /> Handover Scheduled at Campus
                    Vault
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-1">
                    <div>
                      <span className="text-body block text-xs">Venue:</span>
                      <strong className="text-heading">
                        {claim.collectionSchedule.venue}
                      </strong>
                    </div>
                    <div>
                      <span className="text-body block text-xs">
                        Date &amp; Time Slot:
                      </span>
                      <strong className="text-heading">
                        {claim.collectionSchedule.date} (
                        {claim.collectionSchedule.timeSlot})
                      </strong>
                    </div>
                    <div>
                      <span className="text-body block text-xs">
                        Authorized Officer:
                      </span>
                      <strong className="text-heading">
                        {claim.collectionSchedule.authorizedStaff}
                      </strong>
                    </div>
                  </div>
                  <p className="text-xs text-accent-fg/80 pt-1 italic">
                    Bring your BMSCE student ID and any requested proof. Do not
                    share your passcode.
                  </p>
                </div>
              )}

              {/* Security Officer Note */}
              {claim.adminNotes && (
                <div className="p-4 rounded-card bg-page border border-line text-xs text-body flex items-start gap-3">
                  <FileText size={15} className="text-muted shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-body block text-xs">
                      Admin update:
                    </span>
                    <p className="mt-0.5 text-body">{claim.adminNotes}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Claim Detail Modal */}
      {activeClaimModal && (
        <Modal
          isOpen={true}
          onClose={() => setActiveClaimModal(null)}
          title={`Claim File: ${activeClaimModal.id}`}
          subtitle={`Item: ${activeClaimModal.itemTitle}`}
          maxWidth="2xl"
        >
          <div className="space-y-5 text-left text-xs">
            <div className="flex items-center justify-between p-3 rounded-card bg-surface border border-line">
              <div>
                <span className="text-muted block">Claimant:</span>
                <strong className="text-heading">
                  {activeClaimModal.claimantName} (
                  {activeClaimModal.claimantEmail})
                </strong>
              </div>
              <StatusBadge status={activeClaimModal.status} />
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-body  text-xs">
                Submitted Ownership Evidence &amp; Answers:
              </h4>
              {activeClaimModal.answers.map((ans, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-card bg-surface-2 border border-line"
                >
                  <p className="text-body font-semibold mb-1">{ans.question}</p>
                  <p className="text-heading text-sm">{ans.answer}</p>
                </div>
              ))}

              {activeClaimModal.serialOrInvoiceProof && (
                <div className="p-3 rounded-card bg-surface-2 border border-line">
                  <p className="text-body font-semibold mb-1">
                    Uploaded Invoices / Serial Verification:
                  </p>
                  <p className="text-accent-fg font-mono text-sm">
                    {activeClaimModal.serialOrInvoiceProof}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-line flex justify-end">
              <Button variant="ghost" onClick={() => setActiveClaimModal(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default MyClaims
