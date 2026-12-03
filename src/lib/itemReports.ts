import type { ItemCategoryCode, User } from '../types'
import { mapCategoryCode } from './items'
import { supabase } from './supabase'

export type ItemReportStatus = 'pending' | 'approved' | 'rejected'
export type ItemReportType = 'Lost' | 'Found'

export interface AdminItemReport {
  id: string
  type: ItemReportType
  title: string
  category: string
  categoryCode: ItemCategoryCode
  description: string
  location: string
  parentBlock?: string
  floor?: string
  createdAt: string
  verificationStatus: ItemReportStatus
}

interface ItemReportRow {
  id: string
  status: string
  title: string
  category: string
  category_code: string | null
  description: string | null
  location: string
  parent_block: string | null
  floor: string | null
  created_at: string
  verification_status: string
}

const ITEM_REPORT_COLUMNS =
  'id, status, title, category, category_code, description, location, parent_block, floor, created_at, verification_status'

function assertAdmin(user: User): void {
  if (user.role !== 'admin') {
    throw new Error('Admin access is required to manage item reports.')
  }
}

async function assertCurrentAdmin(user: User): Promise<void> {
  assertAdmin(user)
  const { data: { user: authUser }, error } = await supabase.auth.getUser()
  if (error || !authUser) {
    throw new Error('Your session has expired. Please sign in again to manage item reports.')
  }
  if (authUser.id !== user.id) {
    throw new Error('Your signed-in account changed. Please refresh the page and try again.')
  }
}

function mapItemReportRow(row: ItemReportRow): AdminItemReport {
  const type = row.status.trim().toLowerCase()
  if (type !== 'lost' && type !== 'found') {
    throw new Error(`Item report ${row.id} has an unsupported report type.`)
  }

  const verificationStatus = row.verification_status.trim().toLowerCase()
  if (!['pending', 'approved', 'rejected'].includes(verificationStatus)) {
    throw new Error(`Item report ${row.id} has an unsupported verification status.`)
  }

  return {
    id: row.id,
    type: type === 'lost' ? 'Lost' : 'Found',
    title: row.title,
    category: row.category,
    categoryCode: mapCategoryCode(row.category_code, row.category),
    description: row.description ?? '',
    location: row.location,
    parentBlock: row.parent_block ?? undefined,
    floor: row.floor ?? undefined,
    createdAt: row.created_at,
    verificationStatus: verificationStatus as ItemReportStatus,
  }
}

export async function fetchAdminItemReports(user: User): Promise<AdminItemReport[]> {
  await assertCurrentAdmin(user)

  const { data, error } = await supabase
    .from('items')
    .select(ITEM_REPORT_COLUMNS)
    .in('status', ['Lost', 'Found'])
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Could not load item reports (${error.code ?? 'query_error'}): ${error.message}`)
  }

  return (data ?? []).map((row) => mapItemReportRow(row as unknown as ItemReportRow))
}

export async function updateItemReportVerification(
  user: User,
  reportId: string,
  verificationStatus: Exclude<ItemReportStatus, 'pending'>,
): Promise<ItemReportStatus> {
  await assertCurrentAdmin(user)

  const { data, error } = await supabase
    .from('items')
    .update({ verification_status: verificationStatus })
    .eq('id', reportId)
    .eq('verification_status', 'pending')
    .select('id, verification_status')
    .single()

  if (error) {
    throw new Error(`Could not ${verificationStatus} this item report (${error.code ?? 'update_error'}): ${error.message}`)
  }

  const savedStatus = typeof data.verification_status === 'string'
    ? data.verification_status.trim().toLowerCase()
    : ''
  if (data.id !== reportId || savedStatus !== verificationStatus) {
    throw new Error('Supabase returned an unexpected verification result. Refresh the item reports and try again.')
  }

  return verificationStatus
}
