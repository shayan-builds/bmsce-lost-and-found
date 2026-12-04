import React, { useState } from 'react'
import Modal from './Modal'
import Button from './Button'
import { QrCode, Printer, Check, Copy, Shield, Box, Sparkles } from 'lucide-react'

export interface QRModalProps {
  isOpen: boolean
  onClose: () => void
  itemTitle: string
  itemId: string
  vaultLocation?: {
    vaultId: string
    shelf: string
    bin: string
    qrCode: string
  }
}

export const QRModal: React.FC<QRModalProps> = ({
  isOpen,
  onClose,
  itemTitle,
  itemId,
  vaultLocation = {
    vaultId: 'V1-CENTRAL-STORAGE',
    shelf: 'Shelf A-2',
    bin: 'Bin #12',
    qrCode: `QR-${itemId}`,
  },
}) => {
  const [copied, setCopied] = useState(false)
  const [printed, setPrinted] = useState(false)

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(vaultLocation.qrCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePrint = () => {
    setPrinted(true)
    window.print()
    setTimeout(() => setPrinted(false), 3000)
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Printable Campus Vault QR Tag"
      subtitle="Official physical storage label for BMSCE Chief Security Vault"
      maxWidth="md"
    >
      <div className="space-y-6 text-center">
        {/* Printable Label Box */}
        <div className="p-6 bg-[var(--color-surface)] text-[var(--color-heading)] rounded-[var(--radius-card)] border-2 border-dashed border-[var(--color-line-strong)] shadow-[var(--shadow-card)] max-w-sm mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-[var(--color-line-strong)] pb-3 mb-3">
            <div className="flex items-center gap-1.5 text-left">
              <Shield size={16} className="text-accent" />
              <div>
                <p className="text-[11px] font-black tracking-widest uppercase text-[var(--color-heading)]">BMSCE SECURITY</p>
                <p className="text-[9px] text-[var(--color-body)] font-medium">Central Vault</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold bg-[var(--color-surface-2)] px-2 py-0.5 rounded-[var(--radius-chip)] text-accent border border-[var(--color-line)]">
              VAULT TAG
            </span>
          </div>

          {/* QR Pattern Simulation */}
          <div className="my-4 flex flex-col items-center">
            <div className="p-3 bg-[var(--color-surface-2)] rounded-[var(--radius-control)] border border-[var(--color-line)] shadow-[var(--shadow-card)] relative">
              <QrCode size={160} className="text-[var(--color-heading)]" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="w-8 h-8 rounded-lg bg-accent text-accent-ink flex items-center justify-center font-bold text-xs shadow-md border-2 border-[var(--color-surface)]">
                  B
                </span>
              </div>
            </div>
            <p className="font-mono text-xs font-bold text-[var(--color-body)] mt-2 tracking-wider">
              {vaultLocation.qrCode}
            </p>
          </div>

          {/* Item & Storage Info */}
          <div className="text-left bg-[var(--color-surface-2)] p-3 rounded-[var(--radius-control)] border border-[var(--color-line)] space-y-1">
            <p className="text-xs font-bold text-[var(--color-heading)] truncate">{itemTitle}</p>
            <div className="flex items-center justify-between text-[11px] text-[var(--color-body)] pt-1 border-t border-[var(--color-line)]">
              <span>Item ID: <strong className="text-[var(--color-heading)]">{itemId}</strong></span>
              <span>Vault: <strong className="text-[var(--color-heading)]">{vaultLocation.vaultId}</strong></span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[var(--color-body)]">
              <span>Shelf: <strong className="text-[var(--color-heading)]">{vaultLocation.shelf}</strong></span>
              <span>Bin: <strong className="text-accent font-bold">{vaultLocation.bin}</strong></span>
            </div>
          </div>

          <p className="text-[9px] text-[var(--color-muted)] mt-3 italic text-center">
            Scan with campus RFID/Barcode terminal during handover checkout
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            icon={copied ? Check : Copy}
            onClick={handleCopyCode}
            size="sm"
          >
            {copied ? 'Code Copied!' : 'Copy Code'}
          </Button>
          <Button
            variant="primary"
            icon={Printer}
            onClick={handlePrint}
            size="sm"
          >
            {printed ? 'Printed!' : 'Print Tag Label'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default QRModal
