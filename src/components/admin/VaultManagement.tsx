import React, { useEffect, useState } from "react"

import { VaultRecord, Item } from "../../types"

import type { ApprovedVaultClaim } from "../../lib/vault"

import CategoryBadge from "../common/CategoryBadge"

import Button from "../common/Button"

import Modal from "../common/Modal"

import QRModal from "../common/QRModal"

import {
  Vault,
  QrCode,
  PackageCheck,
  Plus,
  RefreshCw,
  AlertTriangle,
  Pencil,
} from "lucide-react"

export interface VaultManagementProps {
  vaultRecords: VaultRecord[]

  items: Item[]

  loading?: boolean

  error?: string | null

  onRetry?: () => void

  onLoadApprovedClaim: (itemId: string) => Promise<ApprovedVaultClaim>

  onAssignStorage: (
    itemId: string,
    vaultId: string,
    shelf: string,
    bin: string,
  ) => Promise<void>

  onCompleteCheckout: (
    itemId: string,

    claimantId: string,

    confirmed: boolean,
  ) => Promise<void>
}

export const VaultManagement: React.FC<VaultManagementProps> = ({
  vaultRecords,

  items,

  loading = false,

  error = null,

  onRetry,

  onLoadApprovedClaim,

  onAssignStorage,

  onCompleteCheckout,
}) => {
  const eligibleItems = items.filter(
    (i) =>
      i.status === "Found" || i.status === "Lost" || i.status === "In Vault",
  )

  const itemById = new Map(items.map((item) => [item.id, item]))

  const [activeQRRecord, setActiveQRRecord] = useState<VaultRecord | null>(null)

  const [assignModalOpen, setAssignModalOpen] = useState(false)

  const [selectedItemId, setSelectedItemId] = useState(
    eligibleItems[0]?.id || "",
  )

  const [vaultId, setVaultId] = useState("V1-ELECTRONICS")

  const [shelf, setShelf] = useState("Shelf B-1")

  const [bin, setBin] = useState("Bin #15")

  const [assignSubmitting, setAssignSubmitting] = useState(false)

  const [assignError, setAssignError] = useState<string | null>(null)

  // Checkout modal

  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false)

  const [activeCheckoutRecord, setActiveCheckoutRecord] =
    useState<VaultRecord | null>(null)

  const [approvedClaimLoading, setApprovedClaimLoading] = useState(false)

  const [approvedClaim, setApprovedClaim] = useState<ApprovedVaultClaim | null>(
    null,
  )

  const [claimantIdInput, setClaimantIdInput] = useState("")

  const [claimantIdConfirmed, setClaimantIdConfirmed] = useState(false)

  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false)

  const [checkoutError, setCheckoutError] = useState<string | null>(null)

  useEffect(() => {
    if (!selectedItemId && eligibleItems.length > 0) {
      setSelectedItemId(eligibleItems[0].id)
    }
  }, [eligibleItems, selectedItemId])

  const openAssignModal = (record?: VaultRecord) => {
    setAssignError(null)

    if (record) {
      setSelectedItemId(record.itemId)

      setVaultId(record.vaultId || "V1-ELECTRONICS")

      setShelf(record.shelf || "Shelf B-1")

      setBin(record.bin || "Bin #15")
    } else {
      setSelectedItemId(eligibleItems[0]?.id || "")

      setVaultId("V1-ELECTRONICS")

      setShelf("Shelf B-1")

      setBin("Bin #15")
    }

    setAssignModalOpen(true)
  }

  const openCheckoutModal = async (record: VaultRecord) => {
    setActiveCheckoutRecord(record)

    setApprovedClaim(null)

    setClaimantIdInput("")

    setClaimantIdConfirmed(false)

    setCheckoutError(null)

    setApprovedClaimLoading(true)

    setCheckoutModalOpen(true)

    try {
      const claim = await onLoadApprovedClaim(record.itemId)

      setApprovedClaim(claim)

      if (claim.approvedCount === 1 && claim.claimantId) {
        setClaimantIdInput(claim.claimantId)
      }
    } catch (err) {
      setCheckoutError(
        err instanceof Error
          ? err.message
          : "Could not verify approved claims for this item.",
      )
    } finally {
      setApprovedClaimLoading(false)
    }
  }

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (
      !activeCheckoutRecord ||
      !approvedClaim ||
      approvedClaim.approvedCount !== 1 ||
      !approvedClaim.claimantId ||
      !claimantIdConfirmed ||
      checkoutSubmitting
    ) {
      return
    }

    const trimmedClaimantId = claimantIdInput.trim()

    if (!trimmedClaimantId) {
      setCheckoutError("Receiving student claimant ID is required.")

      return
    }

    if (trimmedClaimantId !== approvedClaim.claimantId) {
      setCheckoutError(
        "Checkout blocked: entered claimant ID does not match the approved claim claimant.",
      )

      return
    }

    setCheckoutSubmitting(true)

    setCheckoutError(null)

    try {
      await onCompleteCheckout(
        activeCheckoutRecord.itemId,

        trimmedClaimantId,

        true,
      )

      setCheckoutModalOpen(false)

      setActiveCheckoutRecord(null)

      setApprovedClaim(null)

      setClaimantIdInput("")

      setClaimantIdConfirmed(false)
    } catch (err) {
      setCheckoutError(
        err instanceof Error
          ? err.message
          : "Could not complete vault checkout.",
      )
    } finally {
      setCheckoutSubmitting(false)
    }
  }

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedItemId || assignSubmitting) return

    setAssignSubmitting(true)

    setAssignError(null)

    try {
      await onAssignStorage(selectedItemId, vaultId, shelf, bin)

      setAssignModalOpen(false)
    } catch (err) {
      setAssignError(
        err instanceof Error
          ? err.message
          : "Could not assign vault storage location.",
      )
    } finally {
      setAssignSubmitting(false)
    }
  }

  const activeRecords = vaultRecords.filter((r) => r.status !== "Handed Over")

  const v1Count = activeRecords.filter(
    (r) => r.vaultId === "V1-ELECTRONICS",
  ).length

  const v2Count = activeRecords.filter(
    (r) => r.vaultId === "V2-DOCUMENTS",
  ).length

  const v3Count = activeRecords.filter(
    (r) => r.vaultId === "V3-PERISHABLES",
  ).length

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-6 p-4 text-left sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-line">
        <div>
          <span className="text-sm font-medium text-accent-fg">
            Campus storage
          </span>
          <h2 className="text-xl sm:text-2xl font-semibold text-heading tracking-tight mt-0.5">
            Vault and storage
          </h2>
          <p className="text-xs text-muted mt-1">
            Track shelf bins, print barcode tags, and record checkout handovers
            for secured belongings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onRetry && (
            <Button
              variant="outline"
              size="sm"
              icon={RefreshCw}
              onClick={onRetry}
              disabled={loading}
            >
              Refresh
            </Button>
          )}
          <Button
            variant="primary"
            icon={Plus}
            disabled={eligibleItems.length === 0}
            onClick={() => openAssignModal()}
          >
            Assign Storage Location
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-danger/10 border border-danger/30 text-danger text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={18} className="text-danger shrink-0 mt-0.5" />
            <div>
              <strong className="font-semibold text-danger block">
                Could not load Supabase vault inventory
              </strong>
              <p className="mt-0.5 text-danger/90 leading-relaxed">{error}</p>
            </div>
          </div>
          {onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              Retry
            </Button>
          )}
        </div>
      )}

      {/* Storage Units Grid Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-surface border border-line flex items-center justify-between">
          <div>
            <span className="text-xs text-accent-fg block">Vault Unit 01</span>
            <strong className="text-base text-heading">V1-ELECTRONICS</strong>
            <p className="text-xs text-muted mt-0.5">
              {v1Count} Active Item{v1Count === 1 ? "" : "s"}{" "}
            </p>
          </div>
          <Vault size={22} className="text-muted" />
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-line flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-accent-fg font-medium block">
              Vault Unit 02
            </span>
            <strong className="text-base text-heading">
              V2-DOCUMENTS &amp; CARDS
            </strong>
            <p className="text-xs text-muted mt-0.5">
              {v2Count} Active Item{v2Count === 1 ? "" : "s"}
            </p>
          </div>
          <Vault size={26} className="text-accent-fg" />
        </div>

        <div className="p-4 rounded-2xl bg-surface border border-line flex items-center justify-between">
          <div>
            <span className="text-xs text-accent-fg block">Vault Unit 03</span>
            <strong className="text-base text-heading">
              V3-COLD STORAGE / BIO
            </strong>
            <p className="text-xs text-muted mt-0.5">
              {v3Count} Active Item{v3Count === 1 ? "" : "s"} · 24h Disposal
              Tracking
            </p>
          </div>
          <Vault size={22} className="text-muted" />
        </div>
      </div>

      {/* Vault Inventory Table */}
      <div className="bg-surface border border-line rounded-2xl overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-body">
            <thead className="bg-page text-muted font-medium text-[10px] border-b border-line">
              <tr>
                <th className="py-3.5 px-4">Item &amp; Category</th>
                <th className="py-3.5 px-4">Vault Unit</th>
                <th className="py-3.5 px-4">Shelf / Bin Assignment</th>
                <th className="py-3.5 px-4">Intake Date &amp; Staff</th>
                <th className="py-3.5 px-4">Custody Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading && vaultRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-4 text-center text-muted">
                    Loading vault records from Supabase…
                  </td>
                </tr>
              ) : vaultRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-4 text-center text-muted">
                    No items are currently secured in the vault. Use
                    &ldquo;Assign Storage Location&rdquo; to check in an
                    eligible item.
                  </td>
                </tr>
              ) : (
                vaultRecords.map((record) => {
                  const linkedItem = itemById.get(record.itemId)

                  return (
                    <tr
                      key={record.id}
                      className="hover:bg-surface-2 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {linkedItem?.image && (
                            <img
                              src={linkedItem.image}
                              alt={record.itemTitle}
                              className="w-10 h-10 rounded-lg object-cover border border-line shrink-0"
                            />
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <strong className="text-heading font-semibold text-xs">
                                {record.itemTitle}
                              </strong>
                              <CategoryBadge
                                categoryCode={record.categoryCode}
                                size="sm"
                              />
                            </div>
                            <span className="font-mono text-[10px] text-muted block mt-0.5">
                              {record.itemId}
                              {linkedItem?.location
                                ? ` · ${linkedItem.location}`
                                : ""}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-mono text-heading font-bold bg-page px-2.5 py-1 rounded border border-line">
                          {record.vaultId}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div>
                          <span className="text-heading block font-medium">
                            {record.shelf}
                          </span>
                          <strong className="text-accent-fg font-mono text-xs">
                            {record.bin}
                          </strong>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-muted text-[11px]">
                        <div>{record.checkedInDate}</div>
                        <span className="text-muted text-[10px]">
                          By: {record.checkedInBy}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            record.status === "Stored"
                              ? "bg-surface-2 text-body border-line-strong"
                              : record.status === "Pending Collection"
                                ? "bg-warning/10 text-warning border-warning/30 "
                                : "bg-success/10 text-success border-success/30"
                          }`}
                        >
                          {record.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            icon={QrCode}
                            onClick={() => setActiveQRRecord(record)}
                            title="View printable QR Label"
                          >
                            Print QR Tag
                          </Button>

                          {record.status !== "Handed Over" && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                icon={Pencil}
                                onClick={() => openAssignModal(record)}
                                title="Update vault location"
                              >
                                Update Location
                              </Button>
                              <Button
                                variant="primary"
                                size="sm"
                                icon={PackageCheck}
                                onClick={() => {
                                  void openCheckoutModal(record)
                                }}
                              >
                                Checkout
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable QR Tag Modal */}
      {activeQRRecord && (
        <QRModal
          isOpen={true}
          onClose={() => setActiveQRRecord(null)}
          itemId={activeQRRecord.itemId}
          itemTitle={activeQRRecord.itemTitle}
          vaultLocation={{
            vaultId: activeQRRecord.vaultId,

            shelf: activeQRRecord.shelf,

            bin: activeQRRecord.bin,

            qrCode: activeQRRecord.qrCode,
          }}
        />
      )}

      {/* Assign Storage Location Modal */}
      {assignModalOpen && (
        <Modal
          isOpen={true}
          onClose={() => setAssignModalOpen(false)}
          title="Assign Storage Location (Vault, Shelf, Bin)"
          subtitle="Record physical location in campus security room"
          maxWidth="md"
        >
          <form
            onSubmit={handleAssignSubmit}
            className="space-y-4 text-left text-xs"
          >
            <div>
              <label className="block font-semibold text-body mb-1">
                Select Campus Item:
              </label>
              <select
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl bg-page border border-line text-heading"
              >
                {eligibleItems.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.title} · [{i.status}] ({i.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-body mb-1">
                Target Vault Room:
              </label>
              <select
                value={vaultId}
                onChange={(e) => setVaultId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-page border border-line text-heading"
              >
                <option value="V1-ELECTRONICS">
                  V1-ELECTRONICS (High-Security Safe)
                </option>
                <option value="V2-DOCUMENTS">V2-DOCUMENTS &amp; WALLETS</option>
                <option value="V3-PERISHABLES">
                  V3-COLD STORAGE / BIO (24h Rules)
                </option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-body mb-1">
                  Shelf Unit:
                </label>
                <input
                  type="text"
                  required
                  value={shelf}
                  onChange={(e) => setShelf(e.target.value)}
                  placeholder="e.g., Shelf B-2"
                  className="w-full px-3 py-2 rounded-xl bg-page border border-line text-heading"
                />
              </div>

              <div>
                <label className="block font-semibold text-body mb-1">
                  Bin Container #:
                </label>
                <input
                  type="text"
                  required
                  value={bin}
                  onChange={(e) => setBin(e.target.value)}
                  placeholder="e.g., Bin #16"
                  className="w-full px-3 py-2 rounded-xl bg-page border border-line text-heading font-mono"
                />
              </div>
            </div>

            {assignError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs"
              >
                {assignError}
              </div>
            )}

            <div className="pt-3 border-t border-line flex items-center justify-between">
              <Button
                variant="ghost"
                type="button"
                disabled={assignSubmitting}
                onClick={() => setAssignModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                disabled={assignSubmitting || !selectedItemId}
              >
                {assignSubmitting
                  ? "Saving to Supabase…"
                  : "Confirm Bin Allocation"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Handover Checkout Tracking Modal */}
      {checkoutModalOpen && activeCheckoutRecord && (
        <Modal
          isOpen={true}
          onClose={() => setCheckoutModalOpen(false)}
          title="Handover Checkout Verification"
          subtitle={`Item: ${activeCheckoutRecord.itemTitle} (${activeCheckoutRecord.itemId})`}
          maxWidth="md"
        >
          <form
            onSubmit={handleCheckoutSubmit}
            className="space-y-4 text-left text-xs"
          >
            <div className="p-3 rounded-xl bg-page border border-line">
              <span className="text-muted block">Secured Location:</span>
              <strong className="text-heading">
                {activeCheckoutRecord.vaultId} · {activeCheckoutRecord.shelf} ·{" "}
                {activeCheckoutRecord.bin}
              </strong>
            </div>

            {approvedClaimLoading && (
              <div className="p-3 rounded-xl bg-page border border-line text-muted">
                Checking persisted approved claims in Supabase…
              </div>
            )}

            {!approvedClaimLoading &&
              approvedClaim &&
              approvedClaim.approvedCount === 0 && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger"
                >
                  Checkout blocked: no approved persisted claim exists for this
                  item.
                </div>
              )}

            {!approvedClaimLoading &&
              approvedClaim &&
              approvedClaim.approvedCount > 1 && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger"
                >
                  Checkout blocked: {approvedClaim.approvedCount} approved
                  claims exist for this item. Resolve duplicate approvals before
                  handover.
                </div>
              )}

            {!approvedClaimLoading &&
              approvedClaim &&
              approvedClaim.approvedCount === 1 &&
              approvedClaim.claimantId && (
                <>
                  <div className="p-3 rounded-xl bg-accent/10 border border-accent-fg/30 space-y-1">
                    <span className="text-accent-fg font-semibold block">
                      Approved Claim Verified
                    </span>
                    <div className="text-body">
                      Claim ID:{" "}
                      <span className="font-mono text-heading">
                        {approvedClaim.claimId}
                      </span>
                    </div>
                    <div className="text-body">
                      Claimant:{" "}
                      <strong className="text-heading">
                        {approvedClaim.claimantName || "Student"}
                      </strong>
                      {approvedClaim.claimantEmail
                        ? ` (${approvedClaim.claimantEmail})`
                        : ""}
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-body mb-1">
                      Receiving Student Claimant ID (must match approved claim):
                    </label>
                    <input
                      type="text"
                      required
                      value={claimantIdInput}
                      onChange={(e) => setClaimantIdInput(e.target.value)}
                      placeholder="Claimant UUID"
                      className="w-full px-3 py-2 rounded-xl bg-page border border-line text-heading font-mono"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 p-3 rounded-xl bg-page border border-line cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={claimantIdConfirmed}
                      onChange={(e) => setClaimantIdConfirmed(e.target.checked)}
                      className="mt-0.5 rounded accent-accent-fg focus:ring-accent-fg"
                    />
                    <span className="text-body leading-snug">
                      I confirm the receiving student matches the approved claim
                      and I am handing over the physical item now.
                    </span>
                  </label>
                </>
              )}

            {checkoutError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs"
              >
                {checkoutError}
              </div>
            )}

            <div className="pt-3 border-t border-line flex items-center justify-between">
              <Button
                variant="ghost"
                type="button"
                disabled={checkoutSubmitting}
                onClick={() => setCheckoutModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                type="submit"
                disabled={
                  approvedClaimLoading ||
                  !approvedClaim ||
                  approvedClaim.approvedCount !== 1 ||
                  !approvedClaim.claimantId ||
                  !claimantIdConfirmed ||
                  checkoutSubmitting
                }
              >
                {checkoutSubmitting
                  ? "Updating Supabase…"
                  : "Complete Handover & Discharge"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

export default VaultManagement
