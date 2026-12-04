export type Role = 'student' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  department?: string
  usn?: string
  staffId?: string
  avatar?: string
}

export type ItemCategoryCode = 'A' | 'B' | 'C' | 'D' | 'E'

export interface CategoryInfo {
  code: ItemCategoryCode
  name: string
  shortLabel: string
  description: string
  examples: string[]
  badgeColor: string
  requiresProof: boolean
  proofType: 'photo_or_context' | 'invoice_or_serial' | 'standard_photo' | 'optional' | 'perishable_log'
  warning?: string
  disclaimer?: string
  vaultRestricted: boolean
}

export type ItemStatus = 'Lost' | 'Found' | 'In Vault' | 'Claimed' | 'Disposed' | 'Pending'

export type ItemTone = 'teal' | 'amber' | 'red' | 'blue' | 'purple' | 'neutral'

export interface Item {
  id: string
  title: string
  categoryCode: ItemCategoryCode
  category: string
  location: string
  locationId: string
  floor?: number
  parentBlock?: string
  date: string
  timestamp: number
  status: ItemStatus
  tone: ItemTone
  image?: string
  description: string
  reportedBy: string // email (hidden publicly)
  reporterName?: string // hidden publicly
  reporterUsn?: string // hidden publicly
  vaultLocation?: {
    vaultId: string
    shelf: string
    bin: string
    qrCode: string
  }
  proofProvided?: string
  serialNumber?: string
  claimCount: number
  isPerishable?: boolean
  disposalDeadline?: string
}

export type ClaimStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Proof Requested'
  | 'Approved'
  | 'Rejected'
  | 'Collection Scheduled'
  | 'Collected'

export interface Claim {
  id: string
  itemId: string
  itemTitle: string
  categoryCode: ItemCategoryCode
  claimantEmail: string
  claimantName: string
  claimantUsn: string
  submissionDate: string
  status: ClaimStatus
  priority: 'Normal' | 'High' | 'Urgent'
  answers: {
    question: string
    answer: string
  }[]
  evidenceUrl?: string
  serialOrInvoiceProof?: string
  adminNotes?: string
  rejectionReason?: string
  collectionSchedule?: {
    venue: string
    date: string
    timeSlot: string
    authorizedStaff: string
  }
}

export interface VaultRecord {
  id: string
  itemId: string
  itemTitle: string
  categoryCode: ItemCategoryCode
  vaultId: string
  shelf: string
  bin: string
  checkedInDate: string
  checkedInBy: string
  status: 'Stored' | 'Pending Collection' | 'Handed Over'
  qrCode: string
}

export interface DisposalRecord {
  /** Stable item key for both active schedule rows and completed executions. */
  id: string
  itemId: string
  /** UUID of the persisted execution row; absent until disposal is completed. */
  executionRecordId?: string
  itemTitle: string
  categoryCode: ItemCategoryCode
  reportedDate: string
  disposalDeadline: string
  status: 'Active' | 'Approaching' | 'Overdue' | 'Disposed'
  categoryType: 'Perishable (24h)' | 'Expired Retention (90d)' | 'Hazardous/Bio'
  disposalMethod?: 'Safe Waste Disposal' | 'Donation' | 'Recycled'
  executedBy?: string
  executedDate?: string
}

export interface AuditLog {
  id: string
  timestamp: string
  staffId: string
  staffName: string
  action: string
  targetId: string
  details: string
  tone: 'neutral' | 'teal' | 'amber' | 'red' | 'blue'
}

export type StudentScreen = 'dashboard' | 'report' | 'claims' | 'analytics' | 'notifications'
export type AdminScreen = 'overview' | 'queue' | 'item-reports' | 'vault' | 'disposal' | 'audit' | 'analytics'
export type AppScreen = 'login' | StudentScreen | AdminScreen
