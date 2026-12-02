import React, { useState } from 'react'
import { Claim, ClaimStatus } from '../../types'
import StatusBadge from '../common/StatusBadge'
import CategoryBadge from '../common/CategoryBadge'
import Button from '../common/Button'
import Modal from '../common/Modal'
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
} from 'lucide-react'

export interface MyClaimsProps {
  claims: Claim[]
  loading: boolean
  error: string | null
  onRetry: () => void
  onOpenReport: () => void
}

export const MyClaims: React.FC<MyClaimsProps> = ({ claims, loading, error, onRetry, onOpenReport }) => {
  const [selectedTab, setSelectedTab] = useState<string>('All')
  const [activeClaimModal, setActiveClaimModal] = useState<Claim | null>(null)

  const tabs = ['All', 'Under Review', 'Action Required', 'Approved', 'Collected']

  const filteredClaims = claims.filter((claim) => {
    if (selectedTab === 'All') return true
    if (selectedTab === 'Under Review') return claim.status === 'Under Review' || claim.status === 'Submitted'
    if (selectedTab === 'Action Required') return claim.status === 'Proof Requested'
    if (selectedTab === 'Approved') return claim.status === 'Approved' || claim.status === 'Collection Scheduled'
    if (selectedTab === 'Collected') return claim.status === 'Collected'
    return true
  })

  // Timeline Step Status Evaluator
  const getTimelineStepStatus = (claimStatus: ClaimStatus, stepIndex: number) => {
    // Steps: 0: Submitted, 1: Under Review, 2: Verification / Proof, 3: Approved / Scheduled, 4: Collected
    const statusRanks: Record<ClaimStatus, number> = {
      Submitted: 0,
      'Under Review': 1,
      'Proof Requested': 2,
      Approved: 3,
      'Collection Scheduled': 3,
      Collected: 4,
      Rejected: -1,
    }

    const currentRank = statusRanks[claimStatus]
    if (currentRank === -1) return 'rejected'
    if (currentRank > stepIndex) return 'completed'
    if (currentRank === stepIndex) return 'active'
    return 'pending'
  }

  const timelineSteps = [
    { label: 'Submitted', desc: 'Claim logged' },
    { label: 'Under Review', desc: 'Security triage' },
    { label: 'Proof Verified', desc: 'Serial & ID match' },
    { label: 'Collection Scheduled', desc: 'Vault window' },
    { label: 'Handover Completed', desc: 'Signed off' },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-900">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-teal-400 uppercase">
            Campus Verification Tracker
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
            My Submitted Claims
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Track ownership verification progress, security officer appointments, and handover collection schedules.
          </p>
        </div>

        <Button variant="primary" icon={ClipboardCheck} onClick={onOpenReport}>
          File New Report
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-zinc-900">
        {tabs.map((tab) => {
          const isActive = selectedTab === tab
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setSelectedTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? 'bg-zinc-800 text-white border border-zinc-700 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              {tab}
            </button>
          )
        })}
      </div>

      {/* Claims List */}
      {loading ? (
        <div className="p-12 text-center bg-zinc-900/40 border border-zinc-800/80 rounded-2xl" role="status">
          <Clock size={22} className="text-teal-400 mx-auto mb-3 animate-pulse" />
          <p className="text-sm font-semibold text-zinc-300">Loading your claims…</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-zinc-900/40 border border-rose-900/70 rounded-2xl space-y-3" role="alert">
          <AlertCircle size={22} className="text-rose-400 mx-auto" />
          <p className="text-sm font-semibold text-zinc-200">Could not load your claims</p>
          <p className="text-xs text-zinc-400 max-w-xl mx-auto">{error}</p>
          <Button variant="outline" size="sm" onClick={onRetry}>Try again</Button>
        </div>
      ) : filteredClaims.length === 0 ? (
        <div className="p-12 text-center bg-zinc-900/40 border border-zinc-800/80 rounded-2xl space-y-3">
          <div className="w-12 h-12 rounded-full bg-zinc-800 text-zinc-500 mx-auto flex items-center justify-center">
            <Filter size={20} />
          </div>
          <p className="text-sm font-semibold text-zinc-300">No claims match tab "{selectedTab}"</p>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Browse campus items on the main hub and submit a claim with your proof to begin verification.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredClaims.map((claim) => (
            <div
              key={claim.id}
              className="bg-zinc-900/80 border border-zinc-800/90 rounded-2xl p-5 sm:p-6 shadow-xl backdrop-blur-sm space-y-6"
            >
              {/* Claim Card Top Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-950/60 border border-teal-500/30 text-teal-300 flex items-center justify-center font-bold text-xs">
                    <ClipboardCheck size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white">{claim.itemTitle}</h3>
                      <CategoryBadge categoryCode={claim.categoryCode} size="sm" />
                    </div>
                    <span className="font-mono text-xs text-zinc-500">
                      Claim ID: <strong className="text-zinc-300">{claim.id}</strong> · Submitted {claim.submissionDate}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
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
              <div className="pt-2">
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block mb-4">
                  Recovery Verification Progress Timeline:
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 relative">
                  {timelineSteps.map((step, idx) => {
                    const status = getTimelineStepStatus(claim.status, idx)
                    const isCompleted = status === 'completed'
                    const isActive = status === 'active'

                    return (
                      <div
                        key={step.label}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          isCompleted
                            ? 'bg-teal-950/40 border-teal-500/40 text-teal-300'
                            : isActive
                            ? 'bg-amber-950/40 border-amber-500/50 text-amber-200 ring-1 ring-amber-500/30'
                            : 'bg-zinc-950 border-zinc-800/80 text-zinc-500'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-mono font-bold">0{idx + 1}</span>
                          {isCompleted ? (
                            <CheckCircle2 size={13} className="text-teal-400" />
                          ) : isActive ? (
                            <Clock size={13} className="text-amber-400 animate-pulse" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-zinc-800" />
                          )}
                        </div>
                        <p className={`text-xs font-bold leading-tight ${isCompleted ? 'text-teal-200' : isActive ? 'text-white' : 'text-zinc-500'}`}>
                          {step.label}
                        </p>
                        <span className="text-[10px] text-zinc-500 block mt-0.5">{step.desc}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Collection Appointment Card (If Approved / Scheduled) */}
              {claim.collectionSchedule && (
                <div className="p-4 rounded-xl bg-teal-950/60 border border-teal-500/40 text-teal-200 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-teal-300 uppercase tracking-wider">
                    <CheckCircle2 size={15} /> Handover Scheduled at Campus Vault
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-1">
                    <div>
                      <span className="text-zinc-400 block text-[11px]">Venue:</span>
                      <strong className="text-white">{claim.collectionSchedule.venue}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-400 block text-[11px]">Date &amp; Time Slot:</span>
                      <strong className="text-white">
                        {claim.collectionSchedule.date} ({claim.collectionSchedule.timeSlot})
                      </strong>
                    </div>
                    <div>
                      <span className="text-zinc-400 block text-[11px]">Authorized Officer:</span>
                      <strong className="text-white">{claim.collectionSchedule.authorizedStaff}</strong>
                    </div>
                  </div>
                  <p className="text-[11px] text-teal-300/80 pt-1 italic">
                    * Please bring your physical BMSCE Student ID card along with any verified device passcode or spare key.
                  </p>
                </div>
              )}

              {/* Security Officer Note */}
              {claim.adminNotes && (
                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800/80 text-xs text-zinc-300 flex items-start gap-2.5">
                  <FileText size={15} className="text-zinc-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-zinc-400 block text-[11px]">
                      Chief Security Proctor Update:
                    </span>
                    <p className="mt-0.5 text-zinc-300">{claim.adminNotes}</p>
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
            <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-800">
              <div>
                <span className="text-zinc-500 block">Claimant:</span>
                <strong className="text-white">
                  {activeClaimModal.claimantName} ({activeClaimModal.claimantEmail})
                </strong>
              </div>
              <StatusBadge status={activeClaimModal.status} />
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-zinc-400 uppercase tracking-wider text-[11px]">
                Submitted Ownership Evidence &amp; Answers:
              </h4>
              {activeClaimModal.answers.map((ans, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
                  <p className="text-zinc-400 font-semibold mb-1">{ans.question}</p>
                  <p className="text-zinc-200 text-sm">{ans.answer}</p>
                </div>
              ))}

              {activeClaimModal.serialOrInvoiceProof && (
                <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
                  <p className="text-zinc-400 font-semibold mb-1">Uploaded Invoices / Serial Verification:</p>
                  <p className="text-teal-400 font-mono text-sm">{activeClaimModal.serialOrInvoiceProof}</p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-zinc-800 flex justify-end">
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
