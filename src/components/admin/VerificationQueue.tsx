import React, { useState } from 'react'
import { Claim, ClaimStatus, ItemCategoryCode } from '../../types'
import { getLocationLabel } from '../../data/locations'
import StatusBadge from '../common/StatusBadge'
import CategoryBadge from '../common/CategoryBadge'
import Button from '../common/Button'
import Modal from '../common/Modal'
import {
  CheckCircle2,
  XCircle,
  FileQuestion,
  Calendar,
  Eye,
  Filter,
  Search,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react'

export interface VerificationQueueProps {
  claims: Claim[]
  onUpdateClaimStatus: (
    claimId: string,
    newStatus: ClaimStatus,
    adminNotes?: string,
    collectionSchedule?: Claim['collectionSchedule']
  ) => void
}

export const VerificationQueue: React.FC<VerificationQueueProps> = ({
  claims,
  onUpdateClaimStatus,
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('All')
  const [filterPriority, setFilterPriority] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState('')

  // Modal states for action triggers
  const [activeClaim, setActiveClaim] = useState<Claim | null>(null)
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [requestProofModalOpen, setRequestProofModalOpen] = useState(false)
  const [proofRequestNotes, setProofRequestNotes] = useState('')
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false)
  const [collectionVenue, setCollectionVenue] = useState(getLocationLabel('pja-block', 1))
  const [collectionDate, setCollectionDate] = useState('Today (Within 4 Hours)')
  const [collectionTime, setCollectionTime] = useState('02:00 PM - 04:30 PM')

  const filteredClaims = claims.filter((claim) => {
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch =
      !q ||
      claim.claimantEmail.toLowerCase().includes(q) ||
      claim.claimantName.toLowerCase().includes(q) ||
      claim.itemTitle.toLowerCase().includes(q) ||
      claim.id.toLowerCase().includes(q)

    const matchesCat =
      filterCategory === 'All' || claim.categoryCode === filterCategory

    const matchesPriority =
      filterPriority === 'All' || claim.priority === filterPriority

    return matchesSearch && matchesCat && matchesPriority
  })

  // Action Handlers
  const handleApprove = (claim: Claim) => {
    onUpdateClaimStatus(
      claim.id,
      'Approved',
      'Claim approved after verification of institutional records and proof.'
    )
  }

  const handleConfirmReject = () => {
    if (activeClaim) {
      onUpdateClaimStatus(
        activeClaim.id,
        'Rejected',
        rejectionReason || 'Claimant evidence did not match stored item identifiers.'
      )
      setRejectModalOpen(false)
      setActiveClaim(null)
      setRejectionReason('')
    }
  }

  const handleConfirmRequestProof = () => {
    if (activeClaim) {
      onUpdateClaimStatus(
        activeClaim.id,
        'Proof Requested',
        proofRequestNotes || 'Additional purchase invoice or government identity document requested.'
      )
      setRequestProofModalOpen(false)
      setActiveClaim(null)
      setProofRequestNotes('')
    }
  }

  const handleConfirmSchedule = () => {
    if (activeClaim) {
      onUpdateClaimStatus(
        activeClaim.id,
        'Collection Scheduled',
        'Official collection scheduled at campus vault.',
        {
          venue: collectionVenue,
          date: collectionDate,
          timeSlot: collectionTime,
          authorizedStaff: 'Capt. R. Suresh (Chief Security Officer)',
        }
      )
      setScheduleModalOpen(false)
      setActiveClaim(null)
    }
  }

  return (
    <div className="p-6 sm:p-8 space-y-6 text-left">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-teal-400 uppercase">
            Chief Proctor Desk
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-0.5">
            Verification Queue &amp; Claim Triage
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Review claimant evidence against campus intake records before authorizing vault releases.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3 bg-zinc-900/80 border border-zinc-800 rounded-2xl">
        <div className="sm:col-span-6 relative flex items-center">
          <Search size={16} className="absolute left-3.5 text-zinc-500 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by claimant email, name, item, or Claim ID..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 placeholder-zinc-500 text-xs sm:text-sm focus:outline-none focus:border-teal-500"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs sm:text-sm focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Categories (A-E)</option>
            <option value="A">Cat A: Sensitive / High-Value</option>
            <option value="B">Cat B: Electronics</option>
            <option value="C">Cat C: Standard</option>
            <option value="D">Cat D: Daily Essentials</option>
            <option value="E">Cat E: Perishables</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 text-xs sm:text-sm focus:outline-none focus:border-teal-500"
          >
            <option value="All">All Priorities</option>
            <option value="Urgent">Urgent Priority (Cat A/B)</option>
            <option value="High">High Priority</option>
            <option value="Normal">Normal Priority</option>
          </select>
        </div>
      </div>

      {/* Verification Queue Table */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider text-[10px] border-b border-zinc-800">
              <tr>
                <th className="py-3.5 px-4">Claim ID &amp; Item</th>
                <th className="py-3.5 px-4">Claimant (@bmsce.ac.in)</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4">Evidence &amp; Status</th>
                <th className="py-3.5 px-4 text-right">Proctor Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {filteredClaims.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500">
                    No claims found matching current filters.
                  </td>
                </tr>
              ) : (
                filteredClaims.map((claim) => (
                  <tr key={claim.id} className="hover:bg-zinc-850/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div>
                        <strong className="text-white block font-semibold text-xs">
                          {claim.itemTitle}
                        </strong>
                        <span className="font-mono text-[10px] text-zinc-500">
                          {claim.id} · Ref: {claim.itemId}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div>
                        <span className="text-zinc-200 font-bold block">{claim.claimantName}</span>
                        <span className="font-mono text-[11px] text-teal-400">
                          {claim.claimantEmail}
                        </span>
                        <span className="text-[10px] text-zinc-500 block font-mono">
                          USN: {claim.claimantUsn}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <CategoryBadge categoryCode={claim.categoryCode} size="sm" />
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                          claim.priority === 'Urgent'
                            ? 'bg-rose-950 text-rose-300 border-rose-500/50'
                            : claim.priority === 'High'
                            ? 'bg-amber-950 text-amber-300 border-amber-500/50'
                            : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                        }`}
                      >
                        {claim.priority}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <StatusBadge status={claim.status} />
                        {claim.serialOrInvoiceProof && (
                          <span className="block text-[10px] text-teal-400 font-mono truncate max-w-[150px]">
                            {claim.serialOrInvoiceProof}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* View Claim Details */}
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Eye}
                          onClick={() => setActiveClaim(claim)}
                          title="View submitted proof"
                        >
                          Review
                        </Button>

                        {/* Approve */}
                        {claim.status !== 'Approved' && claim.status !== 'Collected' && (
                          <Button
                            variant="primary"
                            size="sm"
                            icon={CheckCircle2}
                            onClick={() => handleApprove(claim)}
                          >
                            Approve
                          </Button>
                        )}

                        {/* Schedule Collection */}
                        {claim.status === 'Approved' && (
                          <Button
                            variant="primary"
                            size="sm"
                            icon={Calendar}
                            onClick={() => {
                              setActiveClaim(claim)
                              setScheduleModalOpen(true)
                            }}
                          >
                            Schedule
                          </Button>
                        )}

                        {/* Request More Proof */}
                        {claim.status === 'Under Review' && (
                          <Button
                            variant="outline"
                            size="sm"
                            icon={FileQuestion}
                            onClick={() => {
                              setActiveClaim(claim)
                              setRequestProofModalOpen(true)
                            }}
                          >
                            Request Proof
                          </Button>
                        )}

                        {/* Reject */}
                        {claim.status !== 'Rejected' && claim.status !== 'Collected' && (
                          <Button
                            variant="danger"
                            size="sm"
                            icon={XCircle}
                            onClick={() => {
                              setActiveClaim(claim)
                              setRejectModalOpen(true)
                            }}
                          >
                            Reject
                          </Button>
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

      {/* Review Details Modal */}
      {activeClaim && !rejectModalOpen && !requestProofModalOpen && !scheduleModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setActiveClaim(null)}
          title={`Triage File: ${activeClaim.id}`}
          subtitle={`Item: ${activeClaim.itemTitle}`}
          maxWidth="2xl"
        >
          <div className="space-y-4 text-left text-xs">
            <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-zinc-500 block">Claimant Account:</span>
                <strong className="text-white text-sm">
                  {activeClaim.claimantName} ({activeClaim.claimantEmail})
                </strong>
                <span className="text-teal-400 font-mono block text-xs mt-0.5">
                  USN: {activeClaim.claimantUsn}
                </span>
              </div>
              <CategoryBadge categoryCode={activeClaim.categoryCode} size="md" />
            </div>

            <div className="space-y-2.5">
              <h4 className="font-bold text-zinc-400 uppercase tracking-wider text-[11px]">
                Claimant Submitted Answers &amp; Verification Proof:
              </h4>
              {activeClaim.answers.map((ans, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
                  <p className="text-zinc-400 font-semibold mb-1">{ans.question}</p>
                  <p className="text-zinc-100 text-sm font-medium">{ans.answer}</p>
                </div>
              ))}

              {activeClaim.serialOrInvoiceProof && (
                <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
                  <p className="text-zinc-400 font-semibold mb-1">Attached Serial / Invoice / ID Proof:</p>
                  <p className="text-teal-400 font-mono text-sm">{activeClaim.serialOrInvoiceProof}</p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
              <Button variant="ghost" onClick={() => setActiveClaim(null)}>
                Close
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  onClick={() => {
                    handleApprove(activeClaim)
                    setActiveClaim(null)
                  }}
                >
                  Approve Claim
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Reject with Reason Modal */}
      {rejectModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setRejectModalOpen(false)}
          title="Reject Claim with Institutional Reason"
          subtitle={`Claim ID: ${activeClaim?.id}`}
          maxWidth="md"
        >
          <div className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Official Rejection Reason (Visible to Claimant):
              </label>
              <textarea
                required
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g., Serial number does not match device; or physical student ID card does not correspond with registered claimant..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs focus:outline-none focus:border-red-500"
              />
            </div>
            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setRejectModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleConfirmReject}>
                Confirm Rejection
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Request Additional Proof Modal */}
      {requestProofModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setRequestProofModalOpen(false)}
          title="Request Additional Ownership Proof"
          subtitle={`Claim ID: ${activeClaim?.id}`}
          maxWidth="md"
        >
          <div className="space-y-4 text-left">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Proof Instructions for Student:
              </label>
              <textarea
                required
                rows={3}
                value={proofRequestNotes}
                onChange={(e) => setProofRequestNotes(e.target.value)}
                placeholder="e.g., Please attach original store purchase invoice or original packaging showing serial number..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="flex items-center justify-between pt-2">
              <Button variant="ghost" onClick={() => setRequestProofModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleConfirmRequestProof}>
                Send Proof Request
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Schedule Handover Modal */}
      {scheduleModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setScheduleModalOpen(false)}
          title="Schedule Handover at Campus Vault"
          subtitle={`Claim ID: ${activeClaim?.id}`}
          maxWidth="md"
        >
          <div className="space-y-4 text-left text-xs">
            <div>
              <label className="block font-semibold text-zinc-300 mb-1">Collection Venue:</label>
              <input
                type="text"
                value={collectionVenue}
                onChange={(e) => setCollectionVenue(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100"
              />
            </div>
            <div>
              <label className="block font-semibold text-zinc-300 mb-1">Scheduled Date:</label>
              <input
                type="text"
                value={collectionDate}
                onChange={(e) => setCollectionDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100"
              />
            </div>
            <div>
              <label className="block font-semibold text-zinc-300 mb-1">Time Slot Window:</label>
              <input
                type="text"
                value={collectionTime}
                onChange={(e) => setCollectionTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-zinc-800">
              <Button variant="ghost" onClick={() => setScheduleModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={handleConfirmSchedule}>
                Confirm Handover Schedule
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default VerificationQueue
