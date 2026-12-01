import React, { useState } from 'react'
import { Item, Claim, User } from '../../types'
import { getLocationLabel } from '../../data/locations'
import { CATEGORIES_CONFIG } from '../../data/mockData'
import Modal from '../common/Modal'
import Button from '../common/Button'
import CategoryBadge from '../common/CategoryBadge'
import {
  ShieldAlert,
  Upload,
  CheckCircle2,
  FileText,
  Lock,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react'

export interface ClaimModalProps {
  item: Item | null
  isOpen: boolean
  onClose: () => void
  user: User
  onSubmitClaim: (claim: Partial<Claim>) => void
}

export const ClaimModal: React.FC<ClaimModalProps> = ({
  item,
  isOpen,
  onClose,
  user,
  onSubmitClaim,
}) => {
  if (!item) return null

  const catConfig = CATEGORIES_CONFIG[item.categoryCode] || CATEGORIES_CONFIG.C

  const [answer1, setAnswer1] = useState('')
  const [answer2, setAnswer2] = useState('')
  const [invoiceOrSerial, setInvoiceOrSerial] = useState('')
  const [fileName, setFileName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  // Category specific questions
  const getQuestions = () => {
    switch (item.categoryCode) {
      case 'A': // High-Value
        return {
          q1: 'Specify private interior details, key ring tokens, or card numbers to confirm ownership:',
          q1Placeholder: 'e.g., Brand of spare keys, specific ID card numbers inside wallet, unique keychain scratch...',
          q2: 'Confirm your Official Government / College ID for in-person Admin Vault match:',
          q2Placeholder: 'e.g., USN: 1BM22..., Aadhaar card last 4 digits...',
          requiresProof: true,
          proofLabel: 'Government / Student ID Photo Verification (Required for Cat A):',
        }
      case 'B': // Electronics
        return {
          q1: 'Provide Device Serial Number, IMEI, or Apple/Google Account details:',
          q1Placeholder: 'e.g., Serial number: H49X..., IMEI: 3589..., or registered Apple ID...',
          q2: 'Physical distinguishing marks, passcode lock screen hint, or case details:',
          q2Placeholder: 'e.g., Lock screen wallpaper is campus building, dent on left bottom speaker...',
          requiresProof: true,
          proofLabel: 'Upload Purchase Invoice, Box Photo, or Proof of Ownership (Required for Cat B):',
        }
      case 'C': // Standard
        return {
          q1: 'Describe brand, exact color shades, zipper/pocket contents, or sizing:',
          q1Placeholder: 'e.g., Size L, grey hoodie with CSE department logo on sleeve...',
          q2: 'Exact date, lecture hall, and circumstances when you lost this item:',
          q2Placeholder: 'e.g., Left on bench outside Room 302 during 11:30 AM tutorial...',
          requiresProof: false,
          proofLabel: 'Attach personal photo wearing/holding item (Optional):',
        }
      case 'D': // Essentials
        return {
          q1: 'State subject name, professor notes, notebook handwriting style, or sticker marks:',
          q1Placeholder: 'e.g., Contains notes for Prof. Sharma Calculus Class, blue ink...',
          q2: 'Where on campus did you last have this essential item?',
          q2Placeholder: `e.g., ${getLocationLabel('vidyarthi-khana')} near the lunch area around 1:15 PM...`,
          requiresProof: false,
          proofLabel: 'Optional Photo / Reference:',
        }
      case 'E': // Perishables
        return {
          q1: 'State contents of container, brand, or dietary prescription details:',
          q1Placeholder: 'e.g., 3-tier stainless steel tiffin with red bag, prescribed allergy meds...',
          q2: 'Acknowledge 24-hour campus disposal protocol timeline:',
          q2Placeholder: 'I confirm this was lost today and will collect before evening protocol.',
          requiresProof: false,
          proofLabel: 'Optional Reference Document:',
        }
    }
  }

  const q = getQuestions()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    setTimeout(() => {
      setSubmitting(false)
      setSubmitted(true)

      onSubmitClaim({
        itemId: item.id,
        itemTitle: item.title,
        categoryCode: item.categoryCode,
        claimantEmail: user.email,
        claimantName: user.name,
        claimantUsn: user.usn || '1BM22CS034',
        submissionDate: 'Just now',
        status: 'Under Review',
        priority: item.categoryCode === 'A' || item.categoryCode === 'B' ? 'Urgent' : 'Normal',
        answers: [
          { question: q.q1, answer: answer1 },
          { question: q.q2, answer: answer2 },
        ],
        serialOrInvoiceProof: invoiceOrSerial || (fileName ? `${fileName} (Uploaded)` : undefined),
      })
    }, 800)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setSubmitted(false)
        onClose()
      }}
      title={
        submitted ? (
          'Verification Claim Submitted'
        ) : (
          <div className="flex items-center gap-2">
            <span>Claim Verification Form</span>
            <CategoryBadge categoryCode={item.categoryCode} size="sm" />
          </div>
        )
      }
      subtitle={
        submitted
          ? 'Your claim is now in the Chief Security Verification Queue.'
          : `Item: ${item.title} (Ref: ${item.id})`
      }
      maxWidth="2xl"
    >
      {submitted ? (
        <div className="py-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center shadow-lg shadow-emerald-950/40 animate-in zoom-in-95">
            <CheckCircle2 size={36} />
          </div>
          <h4 className="text-xl font-bold text-white tracking-tight">
            Claim Under Review (Ref: CLM-2026-{Math.floor(100 + Math.random() * 900)})
          </h4>
          <p className="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
            Our campus security team will review your proof against the secured item records. You will receive an update in the{' '}
            <strong className="text-zinc-200">"My Claims"</strong> dashboard.
          </p>

          {item.categoryCode === 'A' && (
            <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/30 text-amber-200 text-xs max-w-md mx-auto text-left flex items-start gap-2.5">
              <ShieldAlert size={16} className="text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Category A Reminder:</strong> Keep your physical BMSCE Student ID ready when scheduled for collection at the Admin Vault.
              </span>
            </div>
          )}

          <div className="pt-4">
            <Button
              variant="primary"
              onClick={() => {
                setSubmitted(false)
                onClose()
              }}
            >
              Done &amp; Return to Dashboard
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 text-left">
          {/* Category Rule Reminder Alert */}
          {catConfig.warning && (
            <div className="p-3.5 rounded-xl bg-indigo-950/50 border border-indigo-500/40 text-indigo-200 text-xs flex items-start gap-2.5">
              <Lock size={15} className="text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block text-indigo-300">
                  Category {catConfig.code} Ownership Rules:
                </strong>
                <p className="mt-0.5 text-indigo-300/90">{catConfig.warning}</p>
              </div>
            </div>
          )}

          {/* Claimant Identity (Locked to current @bmsce.ac.in user) */}
          <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between text-xs">
            <div>
              <span className="text-zinc-500 block">Claimant Identity:</span>
              <strong className="text-zinc-200">{user.name} ({user.email})</strong>
            </div>
            <span className="font-mono text-teal-400 font-bold bg-teal-950/60 px-2 py-0.5 rounded border border-teal-500/30">
              {user.usn || '1BM22CS034'}
            </span>
          </div>

          {/* Category Question 1 */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              {q.q1} <span className="text-teal-400">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={answer1}
              onChange={(e) => setAnswer1(e.target.value)}
              placeholder={q.q1Placeholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-600 text-sm focus:outline-none focus:border-teal-500 transition-colors"
            />
          </div>

          {/* Category Question 2 */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              {q.q2} <span className="text-teal-400">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={answer2}
              onChange={(e) => setAnswer2(e.target.value)}
              placeholder={q.q2Placeholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-600 text-sm focus:outline-none focus:border-teal-500 transition-colors"
            />
          </div>

          {/* Category B Serial Number / Cat A Specific Field */}
          {item.categoryCode === 'B' && (
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Exact Device Serial Number / IMEI / Apple ID (Strict Verification):
              </label>
              <input
                type="text"
                required
                value={invoiceOrSerial}
                onChange={(e) => setInvoiceOrSerial(e.target.value)}
                placeholder="e.g., H49X9082M or 35489..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-600 text-sm focus:outline-none focus:border-teal-500 font-mono"
              />
            </div>
          )}

          {/* Proof / Invoice Upload Box */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              {q.proofLabel} {q.requiresProof && <span className="text-rose-400">*</span>}
            </label>
            <label className="border-2 border-dashed border-zinc-800 hover:border-zinc-700 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer bg-zinc-900/40 hover:bg-zinc-900/80 transition-colors">
              <Upload size={22} className="text-zinc-500 mb-1.5" />
              <span className="text-xs text-zinc-300 font-medium">
                {fileName ? `Attached: ${fileName}` : 'Click to attach photo, invoice, or receipt (PDF/PNG/JPG)'}
              </span>
              <span className="text-[10px] text-zinc-500 mt-0.5">
                Proof files are strictly encrypted and visible exclusively to Chief Security Officers.
              </span>
              <input
                type="file"
                className="hidden"
                required={q.requiresProof && !fileName && !invoiceOrSerial}
                onChange={handleFileUpload}
              />
            </label>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-zinc-800 flex items-center justify-between">
            <Button variant="ghost" onClick={onClose} type="button">
              Cancel
            </Button>
            <Button variant="primary" type="submit" loading={submitting}>
              Submit Verification Claim
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}

export default ClaimModal
