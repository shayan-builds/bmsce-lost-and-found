import type { Claim, ClaimStatus, ItemCategoryCode, User } from '../types'
import { supabase } from './supabase'

const CLAIM_COLUMNS =
  'id, item_id, claimant_id, status, priority, answers, proof_text, created_at'
const ADMIN_CLAIM_COLUMNS =
  'id, item_id, claimant_id, status, priority, answers, proof_text, rejection_reason, created_at'

interface ClaimRow {
  id: string
  item_id: string
  claimant_id: string
  status: string
  priority: string | null
  answers: unknown
  proof_text: string | null
  created_at: string
}

interface AdminClaimRow extends ClaimRow {
  rejection_reason: string | null
}

interface ItemSummary {
  id: string
  title: string
  category_code: string | null
}

interface ClaimantSummary {
  user_id: string
  full_name: string | null
  email: string | null
}

export type ClaimDecision = 'Approved' | 'Rejected'

export interface CreateClaimInput {
  itemId: string
  itemTitle: string
  categoryCode: ItemCategoryCode
  answers: Claim['answers']
  proofText?: string
}

function mapClaimStatus(value: string): ClaimStatus {
  switch (value.trim().toLowerCase().replace(/[ _-]+/g, ' ')) {
    case 'submitted':
    case 'pending':
      return 'Under Review'
    case 'under review':
      return 'Under Review'
    case 'proof requested':
      return 'Proof Requested'
    case 'approved':
      return 'Approved'
    case 'rejected':
      return 'Rejected'
    case 'collection scheduled':
      return 'Collection Scheduled'
    case 'collected':
      return 'Collected'
    default:
      return 'Submitted'
  }
}

function mapPriority(value: string | null): Claim['priority'] {
  switch (value?.trim().toLowerCase()) {
    case 'urgent':
      return 'Urgent'
    case 'high':
      return 'High'
    default:
      return 'Normal'
  }
}

function mapAnswers(value: unknown): Claim['answers'] {
  if (!Array.isArray(value)) return []
  return value.filter((entry): entry is { question: string; answer: string } => (
    typeof entry === 'object' && entry !== null &&
    typeof (entry as { question?: unknown }).question === 'string' &&
    typeof (entry as { answer?: unknown }).answer === 'string'
  ))
}

function formatSubmissionDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export function mapClaimRowToClaim(
  row: ClaimRow,
  user: User,
  item?: ItemSummary,
): Claim {
  return {
    id: row.id,
    itemId: row.item_id,
    itemTitle: item?.title ?? 'Campus item',
    categoryCode: (item?.category_code && /^[A-E]$/i.test(item.category_code)
      ? item.category_code.toUpperCase()
      : 'C') as ItemCategoryCode,
    claimantEmail: user.email,
    claimantName: user.name,
    claimantUsn: user.usn ?? '',
    submissionDate: formatSubmissionDate(row.created_at),
    status: mapClaimStatus(row.status),
    priority: mapPriority(row.priority),
    answers: mapAnswers(row.answers),
    serialOrInvoiceProof: row.proof_text ?? undefined,
  }
}

async function getAuthenticatedUserId(): Promise<string> {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) {
    throw new Error('Your session has expired. Please sign in again before working with claims.')
  }
  return user.id
}

export async function createClaim(input: CreateClaimInput, user: User): Promise<Claim> {
  const claimantId = await getAuthenticatedUserId()
  if (claimantId !== user.id) {
    throw new Error('Your signed-in account changed. Please refresh the page and try again.')
  }

  const payload = {
    item_id: input.itemId,
    claimant_id: claimantId,
    answers: input.answers,
    proof_text: input.proofText?.trim() || null,
    priority: input.categoryCode === 'A' || input.categoryCode === 'B' ? 'urgent' : 'normal',
  }

  const { data, error } = await supabase
    .from('claims')
    .insert(payload)
    .select(CLAIM_COLUMNS)
    .single()

  if (error) {
    throw new Error(`Could not save your claim (${error.code ?? 'insert_error'}): ${error.message}`)
  }

  return mapClaimRowToClaim(data as unknown as ClaimRow, user, {
    id: input.itemId,
    title: input.itemTitle,
    category_code: input.categoryCode,
  })
}

export async function fetchMyClaims(user: User): Promise<Claim[]> {
  const claimantId = await getAuthenticatedUserId()
  if (claimantId !== user.id) {
    throw new Error('Your signed-in account changed. Please refresh the page and try again.')
  }

  const { data, error } = await supabase
    .from('claims')
    .select(CLAIM_COLUMNS)
    .eq('claimant_id', claimantId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Could not load your claims (${error.code ?? 'query_error'}): ${error.message}`)
  }

  const rows = (data ?? []) as unknown as ClaimRow[]
  const itemIds = [...new Set(rows.map((row) => row.item_id))]
  let itemById = new Map<string, ItemSummary>()

  if (itemIds.length) {
    const { data: itemRows, error: itemError } = await supabase
      .from('items')
      .select('id, title, category_code')
      .in('id', itemIds)

    if (itemError) {
      throw new Error(`Claims loaded, but item details could not be read (${itemError.code ?? 'query_error'}): ${itemError.message}`)
    }
    itemById = new Map((itemRows ?? []).map((item) => [item.id, item as ItemSummary]))
  }

  return rows.map((row) => mapClaimRowToClaim(row, user, itemById.get(row.item_id)))
}

export async function fetchClaimsForAdmin(user: User): Promise<Claim[]> {
  if (user.role !== 'admin') {
    throw new Error('Admin access is required to load the verification queue.')
  }
  const claimantId = await getAuthenticatedUserId()
  if (claimantId !== user.id) {
    throw new Error('Your signed-in account changed. Please refresh the page and try again.')
  }

  const { data, error } = await supabase
    .from('claims')
    .select(ADMIN_CLAIM_COLUMNS)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Could not load the verification queue (${error.code ?? 'query_error'}): ${error.message}`)
  }

  const rows = (data ?? []) as unknown as AdminClaimRow[]
  const itemIds = [...new Set(rows.map((row) => row.item_id))]
  const claimantIds = [...new Set(rows.map((row) => row.claimant_id))]
  const itemById = new Map<string, ItemSummary>()
  const claimantById = new Map<string, ClaimantSummary>()

  if (itemIds.length) {
    const { data: itemRows, error: itemError } = await supabase
      .from('items')
      .select('id, title, category_code')
      .in('id', itemIds)

    if (itemError) {
      console.warn('[claims] Item details unavailable to verification queue', {
        stage: 'admin_item_lookup',
        code: itemError.code,
      })
    } else {
      for (const item of itemRows ?? []) itemById.set(item.id, item as ItemSummary)
    }
  }

  if (claimantIds.length) {
    const { data: profiles, error: profileError } = await supabase
      .from('profiles')
      .select('user_id, full_name, email')
      .in('user_id', claimantIds)

    if (profileError) {
      console.warn('[claims] Claimant profile details unavailable to verification queue', {
        stage: 'admin_claimant_lookup',
        code: profileError.code,
      })
    } else {
      for (const profile of profiles ?? []) {
        claimantById.set(profile.user_id, profile as ClaimantSummary)
      }
    }
  }

  return rows.map((row) => {
    const profile = claimantById.get(row.claimant_id)
    const claimant: User = {
      id: row.claimant_id,
      name: profile?.full_name?.trim() || `Claimant ${row.claimant_id.slice(0, 8)}`,
      email: profile?.email ?? '',
      role: 'student',
    }
    return {
      ...mapClaimRowToClaim(row, claimant, itemById.get(row.item_id)),
      rejectionReason: row.rejection_reason ?? undefined,
    }
  })
}

export interface ClaimDecisionResult {
  id: string
  status: ClaimStatus
  rejectionReason?: string
}

export async function updateClaimDecision(
  user: User,
  claimId: string,
  decision: ClaimDecision,
  reason?: string,
): Promise<ClaimDecisionResult> {
  if (user.role !== 'admin') {
    throw new Error('Admin access is required to update a claim.')
  }
  const claimantId = await getAuthenticatedUserId()
  if (claimantId !== user.id) {
    throw new Error('Your signed-in account changed. Please refresh the page and try again.')
  }

  if (decision === 'Approved') {
    const { data, error } = await supabase.rpc('approve_claim', {
      p_claim_id: claimId,
    })

    if (error) {
      const isDuplicateApproval =
        error.code === '23505' ||
        error.message.includes('23505') ||
        error.message.includes('claims_one_approved_per_item_idx')
      if (isDuplicateApproval) {
        throw new Error(
          'Another claim has already been approved for this item. Only one approved claim is allowed per item.',
        )
      }
      throw new Error(
        `Could not approve this claim (${error.code ?? 'rpc_error'}): ${error.message}`,
      )
    }

    const row = Array.isArray(data) ? data[0] : data
    if (!row || typeof row.id !== 'string') {
      throw new Error('Claim approval succeeded, but the updated claim record was not returned.')
    }

    return {
      id: row.id,
      status: mapClaimStatus(String(row.status ?? 'approved')),
      rejectionReason: typeof row.rejection_reason === 'string' ? row.rejection_reason : undefined,
    }
  }

  const trimmedReason = reason?.trim() ?? ''
  if (!trimmedReason) {
    throw new Error('Enter a rejection reason before confirming the decision.')
  }

  const { data, error } = await supabase
    .from('claims')
    .update({ status: 'rejected', rejection_reason: trimmedReason })
    .eq('id', claimId)
    .select('id, status, rejection_reason')
    .single()

  if (error) {
    throw new Error(`Could not reject this claim (${error.code ?? 'update_error'}): ${error.message}`)
  }

  return {
    id: data.id,
    status: mapClaimStatus(data.status),
    rejectionReason: data.rejection_reason ?? undefined,
  }
}
