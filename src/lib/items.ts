import type { Item, ItemCategoryCode, ItemStatus, ItemTone } from '../types'
import { CAMPUS_LOCATIONS, CAMPUS_LOCATION_BY_ID, getLocationLabel } from '../data/locations'
import { CATEGORIES_CONFIG } from '../data/mockData'
import { resolveStorageImageUrl, resolveStorageImageUrls } from './storage'
import { supabase } from './supabase'

// Explicitly scoped to the 15 columns permitted for authenticated browsing.
// Excludes reporter_id, serial_number, vault_location, and updated_at.
export const ITEM_BROWSE_COLUMNS = [
  'id',
  'title',
  'category',
  'category_code',
  'description',
  'location',
  'location_id',
  'floor',
  'parent_block',
  'status',
  'tone',
  'image_path',
  'is_perishable',
  'disposal_deadline',
  'created_at',
] as const

export interface ItemRow {
  id: string
  title: string
  category: string
  category_code: string | null
  description: string | null
  location: string
  location_id: string | null
  floor: string | null
  parent_block: string | null
  status: string
  tone: string | null
  image_path: string | null
  is_perishable: boolean
  disposal_deadline: string | null
  created_at: string
}

const VALID_CATEGORY_CODES = new Set<ItemCategoryCode>(['A', 'B', 'C', 'D', 'E'])
const VALID_TONES = new Set<ItemTone>(['teal', 'amber', 'red', 'blue', 'purple', 'neutral'])

const STATUS_TONE: Record<ItemStatus, ItemTone> = {
  Lost: 'amber',
  Found: 'teal',
  'In Vault': 'blue',
  Claimed: 'teal',
  Disposed: 'neutral',
  Pending: 'amber',
}

export function mapCategoryCode(rawCode: string | null, categoryName: string): ItemCategoryCode {
  const normalizedCode = rawCode?.trim().toUpperCase()
  if (normalizedCode && VALID_CATEGORY_CODES.has(normalizedCode as ItemCategoryCode)) {
    return normalizedCode as ItemCategoryCode
  }

  const normalizedName = categoryName.trim().toLowerCase()
  if (normalizedName.includes('high-value') || normalizedName.includes('sensitive')) return 'A'
  if (normalizedName.includes('electronic') || normalizedName.includes('gadget')) return 'B'
  if (normalizedName.includes('daily') || normalizedName.includes('essential')) return 'D'
  if (normalizedName.includes('perishable') || normalizedName.includes('special')) return 'E'
  if (normalizedName.includes('standard')) return 'C'

  return 'C'
}

export function mapItemStatus(rawStatus: string): ItemStatus {
  const normalized = rawStatus.trim().toLowerCase().replace(/[_-]+/g, ' ')
  switch (normalized) {
    case 'lost':
      return 'Lost'
    case 'found':
      return 'Found'
    case 'in vault':
    case 'invault':
      return 'In Vault'
    case 'claimed':
      return 'Claimed'
    case 'disposed':
      return 'Disposed'
    case 'pending':
      return 'Pending'
    default:
      return 'Pending'
  }
}

export function mapItemTone(rawTone: string | null, status: ItemStatus): ItemTone {
  const normalized = rawTone?.trim().toLowerCase()
  if (normalized && VALID_TONES.has(normalized as ItemTone)) {
    return normalized as ItemTone
  }
  return STATUS_TONE[status]
}

export function parseItemFloor(rawFloor: string | number | null): number | undefined {
  if (typeof rawFloor === 'number') {
    return Number.isInteger(rawFloor) && rawFloor > 0 ? rawFloor : undefined
  }
  if (typeof rawFloor !== 'string') return undefined

  const trimmed = rawFloor.trim()
  if (!trimmed) return undefined

  if (/^\d+$/.test(trimmed)) {
    const parsed = Number(trimmed)
    return parsed > 0 ? parsed : undefined
  }

  const match = trimmed.match(/(\d+)/)
  if (match) {
    const parsed = Number(match[1])
    return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined
  }

  return undefined
}

export function resolveLocationId(rawLocationId: string | null, rawLocation: string): string {
  if (typeof rawLocationId === 'string' && rawLocationId.trim()) {
    return rawLocationId.trim()
  }

  const normalizedLocation = rawLocation.trim().toLowerCase()
  if (!normalizedLocation) return ''

  const matched = CAMPUS_LOCATIONS.find(
    (loc) =>
      loc.id === normalizedLocation ||
      normalizedLocation.startsWith(loc.name.toLowerCase()),
  )
  return matched?.id ?? ''
}

export function formatItemDate(isoString: string): string {
  const ms = Date.parse(isoString)
  if (!Number.isFinite(ms)) return 'Recently'

  const date = new Date(ms)
  const now = new Date()
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const yesterdayStart = todayStart - 24 * 60 * 60 * 1000
  const dateStart = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

  const timeStr = new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date)

  if (dateStart === todayStart) return `Today, ${timeStr}`
  if (dateStart === yesterdayStart) return `Yesterday, ${timeStr}`

  const dayMonthStr = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
  }).format(date)
  return `${dayMonthStr}, ${timeStr}`
}

// Preserve existing direct URL rendering without assuming unverified Storage bucket public access.
export function resolveItemImage(imagePath: string | null): string | undefined {
  if (typeof imagePath !== 'string') return undefined
  const trimmed = imagePath.trim()
  if (!trimmed) return undefined
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed
  }
  return undefined
}

export function mapItemRowToItem(row: ItemRow, resolvedImageUrl?: string): Item {
  const categoryName = typeof row.category === 'string' ? row.category.trim() : ''
  const categoryCode = mapCategoryCode(row.category_code, categoryName)
  const status = mapItemStatus(typeof row.status === 'string' ? row.status : 'pending')
  const floor = parseItemFloor(row.floor)
  const rawLocation = typeof row.location === 'string' ? row.location.trim() : ''
  const locationId = resolveLocationId(row.location_id, rawLocation)
  const locationInfo = CAMPUS_LOCATION_BY_ID[locationId]
  const location = rawLocation || getLocationLabel(locationId, floor)
  const parentBlock = row.parent_block?.trim() || locationInfo?.parentBlock
  const parsedTimestamp = Date.parse(row.created_at)

  return {
    id: row.id,
    title: typeof row.title === 'string' && row.title.trim() ? row.title.trim() : 'Untitled Item',
    categoryCode,
    category: categoryName || CATEGORIES_CONFIG[categoryCode].name,
    location,
    locationId,
    floor,
    parentBlock,
    date: formatItemDate(row.created_at),
    timestamp: Number.isFinite(parsedTimestamp) ? parsedTimestamp : Date.now(),
    status,
    tone: mapItemTone(row.tone, status),
    image: resolvedImageUrl ?? resolveItemImage(row.image_path),
    description: typeof row.description === 'string' ? row.description : '',
    reportedBy: '',
    claimCount: 0,
    isPerishable:
      typeof row.is_perishable === 'boolean'
        ? row.is_perishable
        : CATEGORIES_CONFIG[categoryCode].proofType === 'perishable_log',
    disposalDeadline: row.disposal_deadline ? formatItemDate(row.disposal_deadline) : undefined,
  }
}

export interface CreateItemReportInput {
  reportType: 'Lost' | 'Found'
  categoryCode: ItemCategoryCode
  title: string
  description: string
  serialOrMark?: string
  locationId: string
  floor?: number
  imagePath?: string | null
}

export interface ItemInsertPayload {
  title: string
  category: string
  category_code: ItemCategoryCode
  description: string | null
  location: string
  location_id: string | null
  floor: string | null
  parent_block: string | null
  reporter_id: string
  status: 'Lost' | 'Found'
  tone: ItemTone
  image_path: string | null
  serial_number: string | null
  is_perishable: boolean
  disposal_deadline: string | null
}

export async function fetchBrowseableItems(): Promise<Item[]> {
  const { data, error } = await supabase
    .from('items')
    .select(ITEM_BROWSE_COLUMNS.join(', '))
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Could not load campus items (${error.code ?? 'query_error'}): ${error.message}`)
  }

  const rows = (data ?? []) as unknown as ItemRow[]
  const resolvedImages = await resolveStorageImageUrls(rows.map((row) => row.image_path))

  return rows.map((row) => {
    const key = typeof row.image_path === 'string' ? row.image_path.trim() : ''
    return mapItemRowToItem(row, key ? resolvedImages.get(key) : undefined)
  })
}

export async function createItemReport(input: CreateItemReportInput): Promise<Item> {
  const {
    data: { user: authUser },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !authUser) {
    throw new Error('Your session has expired. Please sign in again before submitting a report.')
  }

  const catConfig = CATEGORIES_CONFIG[input.categoryCode]
  if (!catConfig) {
    throw new Error('Please select a valid item category.')
  }

  const cleanTitle = input.title.trim()
  const cleanDescription = input.description.trim()
  if (!cleanTitle || !cleanDescription) {
    throw new Error('Item title and description are required.')
  }

  const selectedLocation = CAMPUS_LOCATION_BY_ID[input.locationId]
  if (!selectedLocation) {
    throw new Error('Please select a valid campus location.')
  }

  const resolvedFloor = input.floor ?? selectedLocation.floor
  const isPerishable = catConfig.proofType === 'perishable_log'
  const status: 'Lost' | 'Found' = input.reportType === 'Found' ? 'Found' : 'Lost'
  const serialNumber =
    (catConfig.code === 'A' || catConfig.code === 'B') && input.serialOrMark?.trim()
      ? input.serialOrMark.trim()
      : null

  const cleanImagePath =
    typeof input.imagePath === 'string' && input.imagePath.trim() ? input.imagePath.trim() : null

  const payload: ItemInsertPayload = {
    title: cleanTitle,
    category: catConfig.name,
    category_code: catConfig.code,
    description: cleanDescription || null,
    location: getLocationLabel(selectedLocation.id, resolvedFloor),
    location_id: selectedLocation.id,
    floor: resolvedFloor !== undefined ? String(resolvedFloor) : null,
    parent_block: selectedLocation.parentBlock ?? null,
    reporter_id: authUser.id,
    status,
    tone: STATUS_TONE[status],
    image_path: cleanImagePath,
    serial_number: serialNumber,
    is_perishable: isPerishable,
    disposal_deadline: isPerishable
      ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      : null,
  }

  const { data, error } = await supabase
    .from('items')
    .insert(payload)
    .select(ITEM_BROWSE_COLUMNS.join(', '))
    .single()

  if (error) {
    throw new Error(`Could not save your report (${error.code ?? 'insert_error'}): ${error.message}`)
  }

  const savedRow = data as unknown as ItemRow
  const resolvedImageUrl = await resolveStorageImageUrl(savedRow.image_path)
  return mapItemRowToItem(savedRow, resolvedImageUrl)
}
