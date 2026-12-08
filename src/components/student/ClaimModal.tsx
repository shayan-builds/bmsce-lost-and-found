import React, { useState } from "react"

import { Item, Claim, User } from "../../types"

import type { CreateClaimInput } from "../../lib/claims"

import { getLocationLabel } from "../../data/locations"

import { CATEGORIES_CONFIG } from "../../data/mockData"

import Modal from "../common/Modal"

import Button from "../common/Button"

import CategoryBadge from "../common/CategoryBadge"

import {
  ShieldAlert,
  CheckCircle2,
  FileText,
  Lock,
  AlertTriangle,
} from "lucide-react"

export interface ClaimModalProps {
  item: Item | null

  isOpen: boolean

  onClose: () => void

  user: User

  onSubmitClaim: (claim: CreateClaimInput) => Promise<Claim>
}

export const ClaimModal: React.FC<ClaimModalProps> = ({
  item,

  isOpen,

  onClose,

  user,

  onSubmitClaim,
}) => {
  const [answer1, setAnswer1] = useState("")

  const [answer2, setAnswer2] = useState("")

  const [invoiceOrSerial, setInvoiceOrSerial] = useState("")

  const [submitting, setSubmitting] = useState(false)

  const [submitted, setSubmitted] = useState(false)

  const [submitError, setSubmitError] = useState<string | null>(null)

  const [submittedClaim, setSubmittedClaim] = useState<Claim | null>(null)

  if (!item) return null

  const catConfig = CATEGORIES_CONFIG[item.categoryCode] || CATEGORIES_CONFIG.C

  // Category specific questions

  const getQuestions = () => {
    switch (item.categoryCode) {
      case "A": // High-Value
        return {
          q1: "Describe a private detail that helps identify the item:",

          q1Placeholder:
            "e.g., Keyring tokens, wallet contents, or a distinctive mark. Do not include ID numbers.",

          q2: "Can you show your BMSCE student ID in person if staff request a match?",

          q2Placeholder:
            "Describe the ID you can bring. Do not enter its number.",

          requiresProof: true,

          proofLabel:
            "Government / Student ID Photo Verification (Required for Cat A):",
        }

      case "B": // Electronics
        return {
          q1: "Provide the device model or serial number if you know it:",

          q1Placeholder:
            "e.g., Model and a serial number from the box or receipt. Do not include account details.",

          q2: "Describe a visible mark, case, or other item detail:",

          q2Placeholder:
            "e.g., A dent near the left speaker or a blue case with a small sticker.",

          requiresProof: true,

          proofLabel:
            "Upload Purchase Invoice, Box Photo, or Proof of Ownership (Required for Cat B):",
        }

      case "C": // Standard
        return {
          q1: "Describe brand, exact color shades, zipper/pocket contents, or sizing:",

          q1Placeholder:
            "e.g., Size L, grey hoodie with CSE department logo on sleeve...",

          q2: "Exact date, lecture hall, and circumstances when you lost this item:",

          q2Placeholder:
            "e.g., Left on bench outside Room 302 during 11:30 AM tutorial...",

          requiresProof: false,

          proofLabel: "Attach personal photo wearing/holding item (Optional):",
        }

      case "D": // Essentials
        return {
          q1: "State subject name, professor notes, notebook handwriting style, or sticker marks:",

          q1Placeholder:
            "e.g., Contains notes for Prof. Sharma Calculus Class, blue ink...",

          q2: "Where on campus did you last have this essential item?",

          q2Placeholder: `e.g., ${getLocationLabel("vidyarthi-khana")} near the lunch area around 1:15 PM...`,

          requiresProof: false,

          proofLabel: "Optional Photo / Reference:",
        }

      case "E": // Perishables
        return {
          q1: "State contents of container, brand, or dietary prescription details:",

          q1Placeholder:
            "e.g., 3-tier stainless steel tiffin with red bag, prescribed allergy meds...",

          q2: "Acknowledge 24-hour campus disposal protocol timeline:",

          q2Placeholder:
            "I confirm this was lost today and will collect before evening protocol.",

          requiresProof: false,

          proofLabel: "Optional Reference Document:",
        }
    }
  }

  const q = getQuestions()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setSubmitting(true)

    setSubmitError(null)

    try {
      const claim = await onSubmitClaim({
        itemId: item.id,

        itemTitle: item.title,

        categoryCode: item.categoryCode,

        answers: [
          { question: q.q1, answer: answer1.trim() },

          { question: q.q2, answer: answer2.trim() },
        ],

        proofText: invoiceOrSerial.trim() || undefined,
      })

      setSubmittedClaim(claim)

      setSubmitted(true)
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Your claim could not be saved. Please try again.",
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setSubmitted(false)

        setSubmittedClaim(null)

        setSubmitError(null)

        onClose()
      }}
      title={
        submitted ? (
          "Verification Claim Submitted"
        ) : (
          <div className="flex items-center gap-2">
            <span>Claim Verification Form</span>
            <CategoryBadge categoryCode={item.categoryCode} size="sm" />
          </div>
        )
      }
      subtitle={
        submitted
          ? "Your claim is waiting for admin review."
          : `Item: ${item.title} (Ref: ${item.id})`
      }
      maxWidth="2xl"
    >
      {submitted ? (
        <div className="py-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-success/10 border border-success/30 text-success mx-auto flex items-center justify-center shadow-card animate-in zoom-in-95">
            <CheckCircle2 size={36} />
          </div>
          <h4 className="text-xl font-semibold text-heading tracking-tight">
            Claim submitted
          </h4>
          <p className="text-sm text-body max-w-md mx-auto leading-relaxed">
            The admin team will review your proof. Check the claim status in the{" "}
            <strong className="text-heading">"My Claims"</strong> dashboard.
          </p>

          {item.categoryCode === "A" && (
            <div className="p-4 rounded-card bg-warning/10 border border-warning/30 text-warning text-xs max-w-md mx-auto text-left flex items-start gap-3">
              <ShieldAlert size={16} className="text-warning shrink-0 mt-0.5" />
              <span>
                <strong>Category A Reminder:</strong> Keep your physical BMSCE
                Student ID ready when scheduled for collection at the Admin
                Vault.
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
              Close
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 text-left">
          {/* Category Rule Reminder Alert */}
          {catConfig.warning && (
            <div className="p-4 rounded-card bg-info/10 border border-info/30 text-info text-xs flex items-start gap-3">
              <Lock size={15} className="text-info shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block text-info">
                  Category {catConfig.code} Ownership Rules:
                </strong>
                <p className="mt-0.5 text-info/90">{catConfig.warning}</p>
              </div>
            </div>
          )}

          {/* Claimant Identity (Locked to current @bmsce.ac.in user) */}
          <div className="p-3 rounded-card bg-surface border border-line text-xs">
            <div>
              <span className="text-muted block">Claimant Identity:</span>
              <strong className="text-heading">
                {user.name} ({user.email})
              </strong>
            </div>
            {user.usn && (
              <span className="mt-2 inline-flex rounded-control border border-line bg-surface-2 px-2 py-1 font-mono text-xs text-body">
                Student ID: {user.usn}
              </span>
            )}
          </div>

          {/* Category Question 1 */}
          <div>
            <label className="block text-xs font-semibold text-body mb-1.5">
              {q.q1} <span className="text-accent-fg">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={answer1}
              onChange={(e) => setAnswer1(e.target.value)}
              placeholder={q.q1Placeholder}
              className="w-full px-4 py-3 rounded-control bg-surface border border-line text-heading placeholder:text-muted text-sm focus:outline-none focus:border-accent-fg transition-colors"
            />
          </div>

          {/* Category Question 2 */}
          <div>
            <label className="block text-xs font-semibold text-body mb-1.5">
              {q.q2} <span className="text-accent-fg">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={answer2}
              onChange={(e) => setAnswer2(e.target.value)}
              placeholder={q.q2Placeholder}
              className="w-full px-4 py-3 rounded-control bg-surface border border-line text-heading placeholder:text-muted text-sm focus:outline-none focus:border-accent-fg transition-colors"
            />
          </div>

          {/* Category B Serial Number / Cat A Specific Field */}
          {item.categoryCode === "B" && (
            <div>
              <label className="block text-xs font-semibold text-body mb-1.5">
                Device serial number:
              </label>
              <input
                type="text"
                required
                value={invoiceOrSerial}
                onChange={(e) => setInvoiceOrSerial(e.target.value)}
                placeholder="Enter the device serial number"
                className="w-full px-4 py-3 rounded-control bg-surface border border-line text-heading placeholder:text-muted text-sm focus:outline-none focus:border-accent-fg font-mono"
              />
            </div>
          )}

          {/* Text proof is saved to claims.proof_text; file uploads are outside this workflow. */}
          <div>
            <div className="p-4 rounded-card bg-surface-2 border border-line text-xs text-body flex items-start gap-3">
              <FileText size={15} className="text-muted shrink-0 mt-0.5" />
              <p>
                File attachments are not available here. Describe text proof in
                your answers; the serial or invoice details above are saved with
                your claim.
              </p>
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="p-4 rounded-card bg-danger/10 border border-danger/30 text-danger text-xs flex items-start gap-3"
            >
              <AlertTriangle
                size={15}
                className="text-danger shrink-0 mt-0.5"
              />
              <span>{submitError}</span>
            </div>
          )}

          {/* Actions */}
          <div className="pt-3 border-t border-line flex items-center justify-between">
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
