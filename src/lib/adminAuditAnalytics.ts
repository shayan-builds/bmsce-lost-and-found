import type { User } from '../types'
import { supabase } from './supabase'

export type AuditEventType =
  | 'item.report_submitted'
  | 'item.report_approved'
  | 'item.report_rejected'
  | 'item.vault_checked_in'
  | 'item.handed_over'
  | 'item.disposed'
  | 'claim.submitted'
  | 'claim.approved'
  | 'claim.rejected'

export interface AuditLogEntry {
  id: string
  eventType: AuditEventType
  entityType: 'item' | 'claim'
  entityId: string
  actorId: string | null
  occurredAt: string
  metadata: Record<string, unknown>
}

interface AuditLogRow {
  id: string
  event_type: AuditEventType
  entity_type: 'item' | 'claim'
  entity_id: string
  actor_id: string | null
  occurred_at: string
  metadata: Record<string, unknown> | null
}

export interface AnalyticsFilters {
  reportFrom?: string
  reportTo?: string
  handoverFrom?: string
  handoverTo?: string
  category?: string
}

export interface RecoveryAnalyticsData {
  lostReports: number
  foundReports: number
  pendingReports: number
  approvedReports: number
  rejectedReports: number
  pendingClaims: number
  approvedClaims: number
  rejectedClaims: number
  reportsByCategory: { category: string; count: number }[]
  monthlyReports: { month: string; count: number }[]
  recoveryCount: number
  recoveryRate: number | null
  monthlyRecoveries: { month: string; count: number }[]
}

interface PageError {
  code: string
  message: string
}

interface PageResult<T> {
  data: T[] | null
  error: PageError | null
}

async function readAllPages<T>(
  requestPage: (from: number, to: number) => PromiseLike<PageResult<T>>,
  description: string,
): Promise<T[]> {
  const pageSize = 1000
  const rows: T[] = []
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await requestPage(from, from + pageSize - 1)
    if (error) {
      throw new Error(description + ' (' + (error.code || 'query_error') + '): ' + error.message)
    }
    const page = data ?? []
    rows.push(...page)
    if (page.length < pageSize) return rows
  }
}

async function assertCurrentAdmin(user: User): Promise<void> {
  if (user.role !== 'admin') throw new Error('Admin access is required.')
  const { data: { user: authUser }, error } = await supabase.auth.getUser()
  if (error || !authUser || authUser.id !== user.id) {
    throw new Error('Your signed-in admin session could not be verified. Sign in again and retry.')
  }
}

function dateBounds(fromDate?: string, toDate?: string) {
  const from = fromDate ? new Date(fromDate + 'T00:00:00.000+05:30') : undefined
  const toExclusive = toDate
    ? new Date(new Date(toDate + 'T00:00:00.000+05:30').getTime() + 24 * 60 * 60 * 1000)
    : undefined
  return {
    from: from?.toISOString(),
    toExclusive: toExclusive?.toISOString(),
  }
}

export async function fetchAdminAuditLogs(
  user: User,
  filters: { eventType?: AuditEventType; from?: string; to?: string } = {},
): Promise<AuditLogEntry[]> {
  await assertCurrentAdmin(user)
  const bounds = dateBounds(filters.from, filters.to)
  let query = supabase
    .from('audit_logs')
    .select('id,event_type,entity_type,entity_id,actor_id,occurred_at,metadata')
    .order('occurred_at', { ascending: false })
    .order('id', { ascending: true })
  if (filters.eventType) query = query.eq('event_type', filters.eventType)
  if (bounds.from) query = query.gte('occurred_at', bounds.from)
  if (bounds.toExclusive) query = query.lt('occurred_at', bounds.toExclusive)
  const { data, error } = await query.limit(500)
  if (error) throw new Error('Could not load audit history (' + (error.code ?? 'query_error') + '): ' + error.message)
  return ((data ?? []) as unknown as AuditLogRow[]).map((row) => ({
    id: row.id,
    eventType: row.event_type,
    entityType: row.entity_type,
    entityId: row.entity_id,
    actorId: row.actor_id,
    occurredAt: row.occurred_at,
    metadata: row.metadata ?? {},
  }))
}

export async function fetchRecoveryAnalytics(
  user: User,
  filters: AnalyticsFilters,
): Promise<RecoveryAnalyticsData> {
  await assertCurrentAdmin(user)
  const reportBounds = dateBounds(filters.reportFrom, filters.reportTo)
  const handoverBounds = dateBounds(filters.handoverFrom, filters.handoverTo)
  let itemQuery = supabase
    .from('items')
    .select('id,status,verification_status,category_code,created_at')
    .order('created_at', { ascending: false })
    .order('id', { ascending: true })
  if (reportBounds.from) itemQuery = itemQuery.gte('created_at', reportBounds.from)
  if (reportBounds.toExclusive) itemQuery = itemQuery.lt('created_at', reportBounds.toExclusive)

  const claimQuery = supabase
    .from('claims')
    .select('id,item_id,status,created_at')
    .order('id', { ascending: true })

  const categoryQuery = supabase
    .from('items')
    .select('id,category_code')
    .order('id', { ascending: true })
  const reportSubmissionQuery = supabase
    .from('audit_logs')
    .select('id,entity_id,metadata,occurred_at')
    .eq('event_type', 'item.report_submitted')
    .order('id', { ascending: true })
  const handoverQuery = supabase
    .from('audit_logs')
    .select('id,entity_id,occurred_at')
    .eq('event_type', 'item.handed_over')
    .order('id', { ascending: true })

  const [itemRows, claimRows, categoryRows, reportSubmissionRows, handoverRows] = await Promise.all([
    readAllPages((from, to) => itemQuery.range(from, to), 'Could not load report analytics'),
    readAllPages((from, to) => claimQuery.range(from, to), 'Could not load claim analytics'),
    readAllPages((from, to) => categoryQuery.range(from, to), 'Could not load report categories'),
    readAllPages((from, to) => reportSubmissionQuery.range(from, to), 'Could not load report submission events'),
    readAllPages((from, to) => handoverQuery.range(from, to), 'Could not load handover events'),
  ])

  const filteredItems = filters.category
    ? itemRows.filter((row) => row.category_code === filters.category)
    : itemRows
  const categoryScopeItems = filters.category
    ? categoryRows.filter((row) => row.category_code === filters.category)
    : categoryRows
  const itemIdsInScope = new Set(categoryScopeItems.map((row) => row.id))
  const reportCohortItemIds = new Set(filteredItems.map((row) => row.id))
  const claims = claimRows.filter((row) => reportCohortItemIds.has(row.item_id))
  const scopedHandoverEvents = handoverRows.filter((event) => itemIdsInScope.has(event.entity_id))

  const reportTypes = new Map<string, string>()
  for (const row of filteredItems) {
    const currentType = (row.status ?? '').toLowerCase()
    if (currentType === 'lost' || currentType === 'found') reportTypes.set(row.id, currentType)
  }
  for (const event of reportSubmissionRows) {
    const reportType = (event.metadata as { report_type?: unknown } | null)?.report_type
    if (reportCohortItemIds.has(event.entity_id) && (reportType === 'Lost' || reportType === 'Found')) {
      reportTypes.set(event.entity_id, reportType.toLowerCase())
    }
  }
  const reportStatus = (row: { verification_status: string | null }) =>
    (row.verification_status ?? '').toLowerCase()
  const approvedReports = filteredItems.filter((row) => reportStatus(row) === 'approved')
  const categoryCounts = new Map<string, number>()
  const reportIntakeMonthCounts = new Map<string, number>()

  for (const row of filteredItems) {
    const month = row.created_at.slice(0, 7)
    reportIntakeMonthCounts.set(month, (reportIntakeMonthCounts.get(month) ?? 0) + 1)
  }
  for (const row of approvedReports) {
    const category = row.category_code || 'Uncategorized'
    categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1)
  }

  const eventFrom = handoverBounds.from ? Date.parse(handoverBounds.from) : Number.NEGATIVE_INFINITY
  const eventToExclusive = handoverBounds.toExclusive
    ? Date.parse(handoverBounds.toExclusive)
    : Number.POSITIVE_INFINITY
  const handoversInRange = scopedHandoverEvents.filter((event) => {
    const occurredAt = Date.parse(event.occurred_at)
    return occurredAt >= eventFrom && occurredAt < eventToExclusive
  })
  const recoveredInRange = new Set(handoversInRange.map((event) => event.entity_id))
  const monthlyRecoveredItems = new Map<string, Set<string>>()
  for (const event of handoversInRange) {
    const month = event.occurred_at.slice(0, 7)
    const itemIds = monthlyRecoveredItems.get(month) ?? new Set<string>()
    itemIds.add(event.entity_id)
    monthlyRecoveredItems.set(month, itemIds)
  }

  const approvedCohortIds = new Set(approvedReports.map((row) => row.id))
  const handedOverCohortIds = new Set(
    scopedHandoverEvents
      .filter((event) => approvedCohortIds.has(event.entity_id))
      .map((event) => event.entity_id),
  )
  const claimState = (row: { status: string | null }) => (row.status ?? '').trim().toLowerCase()

  return {
    lostReports: [...reportTypes.values()].filter((type) => type === 'lost').length,
    foundReports: [...reportTypes.values()].filter((type) => type === 'found').length,
    pendingReports: filteredItems.filter((row) => reportStatus(row) === 'pending').length,
    approvedReports: approvedReports.length,
    rejectedReports: filteredItems.filter((row) => reportStatus(row) === 'rejected').length,
    pendingClaims: claims.filter((row) => ['submitted', 'pending', 'under review', 'proof requested'].includes(claimState(row))).length,
    approvedClaims: claims.filter((row) => claimState(row) === 'approved').length,
    rejectedClaims: claims.filter((row) => claimState(row) === 'rejected').length,
    reportsByCategory: [...categoryCounts.entries()].map(([category, count]) => ({ category, count })).sort((a, b) => b.count - a.count),
    monthlyReports: [...reportIntakeMonthCounts.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([month, count]) => ({ month, count })),
    recoveryCount: recoveredInRange.size,
    recoveryRate: approvedReports.length
      ? (handedOverCohortIds.size / approvedReports.length) * 100
      : null,
    monthlyRecoveries: [...monthlyRecoveredItems.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, itemIds]) => ({ month, count: itemIds.size })),
  }
}
