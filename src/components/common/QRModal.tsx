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
        <div className="p-6 bg-surface text-heading rounded-card border-2 border-dashed border-line-strong shadow-card max-w-sm mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between border-b-2 border-line-strong pb-3 mb-3">
            <div className="flex items-center gap-1.5 text-left">
              <Shield size={16} className="text-accent-fg" />
              <div>
                <p className="text-[11px] font-black tracking-widest uppercase text-heading">BMSCE SECURITY</p>
                <p className="text-[9px] text-body font-medium">Central Vault</p>
              </div>
            </div>
            <span className="text-[10px] font-mono font-bold bg-surface-2 px-2 py-0.5 rounded-chip text-accent-fg border border-line">
              VAULT TAG
            </span>
          </div>

          {/* QR Pattern Simulation */}
          <div className="my-4 flex flex-col items-center">
            <div className="p-3 bg-surface-2 rounded-control border border-line shadow-card relative">
              <QrCode size={160} className="text-heading" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="w-8 h-8 rounded-lg bg-accent text-accent-ink flex items-center justify-center font-bold text-xs shadow-md border-2 border-surface">
                  B
                </span>
              </div>
            </div>
            <p className="font-mono text-xs font-bold text-body mt-2 tracking-wider">
              {vaultLocation.qrCode}
            </p>
          </div>

          {/* Item & Storage Info */}
          <div className="text-left bg-surface-2 p-3 rounded-control border border-line space-y-1">
            <p className="text-xs font-bold text-heading truncate">{itemTitle}</p>
            <div className="flex items-center justify-between text-[11px] text-body pt-1 border-t border-line">
              <span>Item ID: <strong className="text-heading">{itemId}</strong></span>
              <span>Vault: <strong className="text-heading">{vaultLocation.vaultId}</strong></span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-body">
              <span>Shelf: <strong className="text-heading">{vaultLocation.shelf}</strong></span>
              <span>Bin: <strong className="text-accent-fg font-bold">{vaultLocation.bin}</strong></span>
            </div>
          </div>

          <p className="text-[9px] text-muted mt-3 italic text-center">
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
