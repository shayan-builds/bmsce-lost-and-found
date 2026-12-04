import type { DisposalRecord, ItemCategoryCode, User } from '../types'
import { formatItemDate, mapCategoryCode } from './items'
import { supabase } from './supabase'

export type DisposalMethod = 'Safe Waste Disposal' | 'Donation' | 'Recycled'

interface DisposalScheduleRow {
  disposal_record_id: string | null
  item_id: string
  item_title: string
  category: string
  category_code: string | null
  reported_at: string
  deadline: string | null
  is_perishable: boolean
  status: string
  disposal_method: string | null
  executed_by: string | null
  executed_at: string | null
}

export interface ExecuteDisposalResult {
  disposalRecordId: string
  itemId: string
  status: 'Disposed'
  disposalMethod: DisposalMethod
  executedAt: string
}

function assertAdmin(user: User): void {
  if (user.role !== 'admin') throw new Error('Admin access is required to manage disposal.')
}

function mapScheduleRow(row: DisposalScheduleRow): DisposalRecord {
  const status = row.status.trim().toLowerCase()
  if (!['active', 'approaching', 'overdue', 'disposed'].includes(status)) {
    throw new Error(`Unsupported disposal schedule status for item ${row.item_id}.`)
  }

  const method = row.disposal_method
  if (method && !['Safe Waste Disposal', 'Donation', 'Recycled'].includes(method)) {
    throw new Error(`Unsupported disposal method for item ${row.item_id}.`)
  }

  return {
    id: row.item_id,
    itemId: row.item_id,
    executionRecordId: row.disposal_record_id ?? undefined,
    itemTitle: row.item_title,
    categoryCode: mapCategoryCode(row.category_code, row.category),
    reportedDate: formatItemDate(row.reported_at),
    disposalDeadline: row.deadline ? formatItemDate(row.deadline) : 'No deadline set',
    status: status[0].toUpperCase() + status.slice(1) as DisposalRecord['status'],
    categoryType: row.is_perishable ? 'Perishable (24h)' : 'Expired Retention (90d)',
    disposalMethod: method as DisposalMethod | undefined,
    executedBy: row.executed_by ?? undefined,
    executedDate: row.executed_at ? formatItemDate(row.executed_at) : undefined,
  }
}

export async function fetchDisposalSchedule(user: User): Promise<DisposalRecord[]> {
  assertAdmin(user)
  const { data, error } = await supabase.rpc('get_disposal_schedule')
  if (error) {
    throw new Error(`Could not load disposal schedule (${error.code ?? 'rpc_error'}): ${error.message}`)
  }
  return ((data ?? []) as unknown as DisposalScheduleRow[]).map(mapScheduleRow)
}

export async function executeDisposal(
  user: User,
  itemId: string,
  method: DisposalMethod,
): Promise<ExecuteDisposalResult> {
  assertAdmin(user)
  if (!itemId) throw new Error('An item is required for disposal.')

  const { data, error } = await supabase.rpc('execute_item_disposal', {
    p_item_id: itemId,
    p_disposal_method: method,
  })
  if (error) {
    if (error.message.includes('status must be exactly In Vault')) {
      throw new Error('This item is no longer eligible for disposal. Refresh the schedule and try again.')
    }
    if (error.message.includes('claim')) {
      throw new Error('Disposal is blocked because this item has a claim that is not rejected.')
    }
    if (error.message.includes('already has a disposal record')) {
      throw new Error('This item has already been disposed. Refresh the schedule.')
    }
    if (error.code === '23505') {
      throw new Error('This item already has a disposal record. Refresh the schedule before retrying.')
    }
    throw new Error(`Could not execute disposal (${error.code ?? 'rpc_error'}): ${error.message}`)
  }

  const row = Array.isArray(data) ? data[0] : data
  if (!row || typeof row.disposal_record_id !== 'string' || typeof row.executed_at !== 'string') {
    throw new Error('Disposal completed, but the saved result was not returned. Refresh the schedule.')
  }
  return {
    disposalRecordId: row.disposal_record_id,
    itemId: row.item_id,
    status: 'Disposed',
    disposalMethod: row.disposal_method as DisposalMethod,
    executedAt: row.executed_at,
  }
}
