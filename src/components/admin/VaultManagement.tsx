import React, { useState } from 'react'
import { VaultRecord, Item } from '../../types'
import CategoryBadge from '../common/CategoryBadge'
import Button from '../common/Button'
import Modal from '../common/Modal'
import QRModal from '../common/QRModal'
import {
  Vault,
  QrCode,
  CheckCircle2,
  PackageCheck,
  Search,
  Plus,
  Printer,
  ShieldCheck,
  MapPin,
  Box,
} from 'lucide-react'

export interface VaultManagementProps {
  vaultRecords: VaultRecord[]
  items: Item[]
  onAssignStorage: (itemId: string, vaultId: string, shelf: string, bin: string) => void
  onCompleteCheckout: (recordId: string, claimantName: string, staffName: string) => void
}

export const VaultManagement: React.FC<VaultManagementProps> = ({
  vaultRecords,
  items,
  onAssignStorage,
  onCompleteCheckout,
}) => {
  const [activeQRRecord, setActiveQRRecord] = useState<VaultRecord | null>(null)
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [selectedItemId, setSelectedItemId] = useState(items[0]?.id || '')
  const [vaultId, setVaultId] = useState('V1-ELECTRONICS')
  const [shelf, setShelf] = useState('Shelf B-1')
  const [bin, setBin] = useState('Bin #15')

  // Checkout modal
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false)
  const [activeCheckoutRecord, setActiveCheckoutRecord] = useState<VaultRecord | null>(null)
  const [claimantName, setClaimantName] = useState('')
  const [claimantIdConfirmed, setClaimantIdConfirmed] = useState(false)

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (activeCheckoutRecord && claimantIdConfirmed) {
      onCompleteCheckout(
        activeCheckoutRecord.id,
        claimantName || 'Verified Student',
        'Capt. R. Suresh (Chief Security Officer)'
      )
      setCheckoutModalOpen(false)
      setActiveCheckoutRecord(null)
      setClaimantName('')
      setClaimantIdConfirmed(false)
    }
  }

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onAssignStorage(selectedItemId, vaultId, shelf, bin)
    setAssignModalOpen(false)
  }

  return (
    <div className="p-6 sm:p-8 space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-teal-400 uppercase">
            Campus Physical Custody
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-0.5">
            Admin Vault &amp; Physical Storage Units
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Track shelf bins, print barcode tags, and record checkout handovers for secured belongings.
          </p>
        </div>

        <Button
          variant="primary"
          icon={Plus}
          onClick={() => setAssignModalOpen(true)}
        >
          Assign Storage Location
        </Button>
      </div>

      {/* Storage Units Grid Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider block">
              Vault Unit 01
            </span>
            <strong className="text-base text-white">V1-ELECTRONICS</strong>
            <p className="text-xs text-zinc-500 mt-0.5">14 Bins In Use · Safe Lock Active</p>
          </div>
          <Vault size={26} className="text-indigo-400" />
        </div>

        <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-teal-400 font-bold uppercase tracking-wider block">
              Vault Unit 02
            </span>
            <strong className="text-base text-white">V2-DOCUMENTS &amp; CARDS</strong>
            <p className="text-xs text-zinc-500 mt-0.5">8 Bins In Use · Tamper Proof</p>
          </div>
          <Vault size={26} className="text-teal-400" />
        </div>

        <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-purple-400 font-bold uppercase tracking-wider block">
              Vault Unit 03
            </span>
            <strong className="text-base text-white">V3-COLD STORAGE / BIO</strong>
            <p className="text-xs text-zinc-500 mt-0.5">4 Bins Active · 24h Disposal Tracking</p>
          </div>
          <Vault size={26} className="text-purple-400" />
        </div>
      </div>

      {/* Vault Inventory Table */}
      <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 text-zinc-400 font-bold uppercase tracking-wider text-[10px] border-b border-zinc-800">
              <tr>
                <th className="py-3.5 px-4">Item &amp; Category</th>
                <th className="py-3.5 px-4">Vault Unit</th>
                <th className="py-3.5 px-4">Shelf / Bin Assignment</th>
                <th className="py-3.5 px-4">Intake Date &amp; Staff</th>
                <th className="py-3.5 px-4">Custody Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {vaultRecords.map((record) => (
                <tr key={record.id} className="hover:bg-zinc-850/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <div>
                      <strong className="text-white block font-semibold text-xs">
                        {record.itemTitle}
                      </strong>
                      <span className="font-mono text-[10px] text-zinc-500">
                        {record.itemId}
                      </span>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="font-mono text-zinc-200 font-bold bg-zinc-950 px-2.5 py-1 rounded border border-zinc-800">
                      {record.vaultId}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <div>
                      <span className="text-zinc-200 block font-medium">{record.shelf}</span>
                      <strong className="text-teal-400 font-mono text-xs">{record.bin}</strong>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-zinc-400 text-[11px]">
                    <div>{record.checkedInDate}</div>
                    <span className="text-zinc-500 text-[10px]">By: {record.checkedInBy}</span>
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                        record.status === 'Stored'
                          ? 'bg-blue-950 text-blue-300 border-blue-500/40'
                          : record.status === 'Pending Collection'
                          ? 'bg-amber-950 text-amber-300 border-amber-500/40 animate-pulse'
                          : 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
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

                      {record.status !== 'Handed Over' && (
                        <Button
                          variant="primary"
                          size="sm"
                          icon={PackageCheck}
                          onClick={() => {
                            setActiveCheckoutRecord(record)
                            setCheckoutModalOpen(true)
                          }}
                        >
                          Checkout
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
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
          <form onSubmit={handleAssignSubmit} className="space-y-4 text-left text-xs">
            <div>
              <label className="block font-semibold text-zinc-300 mb-1">Select Campus Item:</label>
              <select
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100"
              >
                {items.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.title} ({i.id})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-zinc-300 mb-1">Target Vault Room:</label>
              <select
                value={vaultId}
                onChange={(e) => setVaultId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100"
              >
                <option value="V1-ELECTRONICS">V1-ELECTRONICS (High-Security Safe)</option>
                <option value="V2-DOCUMENTS">V2-DOCUMENTS &amp; WALLETS</option>
                <option value="V3-PERISHABLES">V3-COLD STORAGE / BIO (24h Rules)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-zinc-300 mb-1">Shelf Unit:</label>
                <input
                  type="text"
                  required
                  value={shelf}
                  onChange={(e) => setShelf(e.target.value)}
                  placeholder="e.g., Shelf B-2"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-300 mb-1">Bin Container #:</label>
                <input
                  type="text"
                  required
                  value={bin}
                  onChange={(e) => setBin(e.target.value)}
                  placeholder="e.g., Bin #16"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 font-mono"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
              <Button variant="ghost" onClick={() => setAssignModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Confirm Bin Allocation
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
          <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-left text-xs">
            <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800">
              <span className="text-zinc-500 block">Secured Location:</span>
              <strong className="text-white">
                {activeCheckoutRecord.vaultId} · {activeCheckoutRecord.shelf} · {activeCheckoutRecord.bin}
              </strong>
            </div>

            <div>
              <label className="block font-semibold text-zinc-300 mb-1">
                Collecting Student Name &amp; USN:
              </label>
              <input
                type="text"
                required
                value={claimantName}
                onChange={(e) => setClaimantName(e.target.value)}
                placeholder="e.g., Ananya K. (1BM22CS034)"
                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100"
              />
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-zinc-950 border border-zinc-800 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={claimantIdConfirmed}
                onChange={(e) => setClaimantIdConfirmed(e.target.checked)}
                className="mt-0.5 rounded text-teal-600 focus:ring-teal-500"
              />
              <span className="text-zinc-300 leading-snug">
                I confirm the claimant presented an authentic physical BMSCE Student ID / Govt Photo ID matching the claim file.
              </span>
            </label>

            <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
              <Button variant="ghost" onClick={() => setCheckoutModalOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={!claimantIdConfirmed}>
                Complete Handover &amp; Discharge
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

export default VaultManagement
