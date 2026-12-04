import type { Item, VaultRecord } from '../types'
import {
  formatItemDate,
  ITEM_BROWSE_COLUMNS,
  mapItemRowToItem,
  type ItemRow,
} from './items'
import { resolveStorageImageUrl, resolveStorageImageUrls } from './storage'
import { supabase } from './supabase'

export const VAULT_ITEM_COLUMNS = [
  ...ITEM_BROWSE_COLUMNS,
  'vault_location',
  'updated_at',
] as const

export interface VaultItemRow extends ItemRow {
  vault_location: string | null
  updated_at?: string | null
}

export interface StoredVaultLocation {
  vaultId: string
  shelf: string
  bin: string
  qrCode: string
  checkedInDate?: string
  checkedInBy?: string
}

export interface VaultItemData {
  vaultRecords: VaultRecord[]
  items: Item[]
}

function parseVaultLocation(
  raw: string | null,
  itemId: string,
): StoredVaultLocation | undefined {
  if (!raw || typeof raw !== 'string') return undefined
  const trimmed = raw.trim()
  if (!trimmed) return undefined

  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as Partial<StoredVaultLocation>
      if (parsed && typeof parsed.vaultId === 'string') {
        return {
          vaultId: parsed.vaultId,
          shelf: typeof parsed.shelf === 'string' && parsed.shelf ? parsed.shelf : 'Shelf A-1',
          bin: typeof parsed.bin === 'string' && parsed.bin ? parsed.bin : 'Bin #01',
          qrCode:
            typeof parsed.qrCode === 'string' && parsed.qrCode
              ? parsed.qrCode
              : `QR-${itemId}-VAULT`,
          checkedInDate: parsed.checkedInDate,
          checkedInBy: parsed.checkedInBy,
        }
      }
    } catch {
      // Fall through to plain-string parsing.
    }
  }

  const parts = trimmed.split('·').map((part) => part.trim())
  return {
    vaultId: parts[0] || 'V1-ELECTRONICS',
    shelf: parts[1] || 'Shelf A-1',
    bin: parts[2] || 'Bin #01',
    qrCode: `QR-${itemId}-VAULT`,
  }
}

function mapVaultRow(
  row: VaultItemRow,
  resolvedImageUrl?: string,
): { item: Item; vaultRecord: VaultRecord | null } {
  const baseItem = mapItemRowToItem(row, resolvedImageUrl)
  const parsedVault = parseVaultLocation(row.vault_location, row.id)

  const item: Item = parsedVault
    ? {
        ...baseItem,
        vaultLocation: {
          vaultId: parsedVault.vaultId,
          shelf: parsedVault.shelf,
          bin: parsedVault.bin,
          qrCode: parsedVault.qrCode,
        },
      }
    : baseItem

  if (item.status !== 'In Vault' && item.status !== 'Claimed') {
    return { item, vaultRecord: null }
  }

  if (item.status === 'Claimed' && !parsedVault) {
    return { item, vaultRecord: null }
  }

  const vaultRecord: VaultRecord = {
    id: row.id,
    itemId: row.id,
    itemTitle: item.title,
    categoryCode: item.categoryCode,
    vaultId: parsedVault?.vaultId || 'Unassigned',
    shelf: parsedVault?.shelf || 'Unassigned',
    bin: parsedVault?.bin || '—',
    checkedInDate: parsedVault?.checkedInDate
      ? formatItemDate(parsedVault.checkedInDate)
      : formatItemDate(row.updated_at || row.created_at),
    checkedInBy: parsedVault?.checkedInBy || 'Campus Security',
    status: item.status === 'Claimed' ? 'Handed Over' : 'Stored',
    qrCode: parsedVault?.qrCode || `QR-${row.id}-VAULT`,
  }

  return { item, vaultRecord }
}

function assertAdmin(isAdmin: boolean) {
  if (!isAdmin) {
    throw new Error('Only authorized administrators can perform vault operations.')
  }
}

/**
 * Fetch real items from `public.items` for the admin Vault Management view via
 * the admin-only `get_vault_items` RPC (avoiding broad column grants).
 */
export async function fetchVaultData(isAdmin: boolean): Promise<VaultItemData> {
  assertAdmin(isAdmin)

  const { data, error } = await supabase.rpc('get_vault_items')

  if (error) {
    throw new Error(
      `Could not load vault inventory (${error.code ?? 'rpc_error'}): ${error.message}`,
    )
  }

  const rows = (data ?? []) as unknown as VaultItemRow[]
  const resolvedImages = await resolveStorageImageUrls(rows.map((row) => row.image_path))

  const items: Item[] = []
  const vaultRecords: VaultRecord[] = []

  for (const row of rows) {
    const imageKey = typeof row.image_path === 'string' ? row.image_path.trim() : ''
    const { item, vaultRecord } = mapVaultRow(
      row,
      imageKey ? resolvedImages.get(imageKey) : undefined,
    )
    items.push(item)
    if (vaultRecord) {
      vaultRecords.push(vaultRecord)
    }
  }

  return { vaultRecords, items }
}

export interface AssignVaultStorageInput {
  itemId: string
  vaultId: string
  shelf: string
  bin: string
  staffName: string
  isAdmin: boolean
}

/**
 * Move an eligible item into the vault (`status = 'In Vault'`) or update its vault
 * location via the admin-only `assign_item_to_vault` RPC. Preserves existing
 * check-in metadata and checks current item status atomically in the database.
 */
export async function assignItemToVault(
  input: AssignVaultStorageInput,
): Promise<{ item: Item; vaultRecord: VaultRecord }> {
  assertAdmin(input.isAdmin)

  const cleanVaultId = input.vaultId.trim()
  const cleanShelf = input.shelf.trim()
  const cleanBin = input.bin.trim()
  if (!input.itemId || !cleanVaultId || !cleanShelf || !cleanBin) {
    throw new Error('Item, vault unit, shelf, and bin are all required.')
  }

  const { data, error } = await supabase.rpc('assign_item_to_vault', {
    p_item_id: input.itemId,
    p_vault_id: cleanVaultId,
    p_shelf: cleanShelf,
    p_bin: cleanBin,
    p_staff_name: input.staffName.trim() || 'Campus Security',
  })

  if (error) {
    throw new Error(
      `Could not update vault storage (${error.code ?? 'rpc_error'}): ${error.message}`,
    )
  }

  const row = (Array.isArray(data) ? data[0] : data) as VaultItemRow | undefined
  if (!row) {
    throw new Error('Vault storage update succeeded, but the updated item was not returned.')
  }

  const resolvedUrl = await resolveStorageImageUrl(row.image_path)
  const { item, vaultRecord } = mapVaultRow(row, resolvedUrl)

  if (!vaultRecord) {
    throw new Error('Vault record could not be constructed after update.')
  }

  return { item, vaultRecord }
}

export interface ApprovedVaultClaim {
  approvedCount: number
  claimId: string | null
  itemId: string
  claimantId: string | null
  claimantName: string | null
  claimantEmail: string | null
}

/**
 * Look up the single persisted approved claim for a vaulted item via the
 * admin-only RPC. Never reads mock claims.
 */
export async function fetchApprovedClaimForVaultItem(
  itemId: string,
  isAdmin: boolean,
): Promise<ApprovedVaultClaim> {
  assertAdmin(isAdmin)

  if (!itemId) {
    throw new Error('Item ID is required to verify approved claims.')
  }

  const { data, error } = await supabase.rpc('get_approved_claim_for_vault_item', {
    p_item_id: itemId,
  })

  if (error) {
    throw new Error(
      `Could not verify approved claim (${error.code ?? 'rpc_error'}): ${error.message}`,
    )
  }

  const row = Array.isArray(data) ? data[0] : data
  if (!row) {
    return {
      approvedCount: 0,
      claimId: null,
      itemId,
      claimantId: null,
      claimantName: null,
      claimantEmail: null,
    }
  }

  return {
    approvedCount: Number(row.approved_count ?? 0),
    claimId: typeof row.claim_id === 'string' ? row.claim_id : null,
    itemId: typeof row.item_id === 'string' ? row.item_id : itemId,
    claimantId: typeof row.claimant_id === 'string' ? row.claimant_id : null,
    claimantName: typeof row.claimant_name === 'string' ? row.claimant_name : null,
    claimantEmail: typeof row.claimant_email === 'string' ? row.claimant_email : null,
  }
}

export interface ReleaseVaultItemInput {
  itemId: string
  claimantId: string
  confirmed: boolean
  isAdmin: boolean
}

export interface ReleaseVaultItemResult {
  item: Item
  vaultRecord: VaultRecord
  claimId: string
  claimantId: string
}

/**
 * Release a vaulted item (`status = 'In Vault'` -> `'Claimed'`) via the trusted
 * `complete_vault_checkout` database RPC, enforcing single approved claim,
 * matching claimant_id, In Vault status, admin role, and explicit confirmation.
 */
export async function releaseVaultItem(
  input: ReleaseVaultItemInput,
): Promise<ReleaseVaultItemResult> {
  assertAdmin(input.isAdmin)

  const cleanClaimantId = input.claimantId.trim()
  if (!input.itemId || !cleanClaimantId) {
    throw new Error('Item ID and approved claimant ID are required for checkout.')
  }

  if (!input.confirmed) {
    throw new Error('Explicit administrator handover confirmation is required.')
  }

  const { data: rpcData, error: rpcError } = await supabase.rpc(
    'complete_vault_checkout',
    {
      p_item_id: input.itemId,
      p_claimant_id: cleanClaimantId,
      p_confirmed: true,
    },
  )

  if (rpcError) {
    throw new Error(
      `Could not complete vault checkout (${rpcError.code ?? 'rpc_error'}): ${rpcError.message}`,
    )
  }

  const rpcRow = Array.isArray(rpcData) ? rpcData[0] : rpcData
  const claimId = typeof rpcRow?.claim_id === 'string' ? rpcRow.claim_id : ''

  const { data: vaultRows, error: itemError } = await supabase.rpc('get_vault_items')

  if (itemError) {
    throw new Error(
      `Checkout updated status, but could not reload item (${itemError.code ?? 'rpc_error'}): ${itemError.message}`,
    )
  }

  const row = ((vaultRows ?? []) as unknown as VaultItemRow[]).find(
    (entry) => entry.id === input.itemId,
  )
  if (!row) {
    throw new Error('Checkout updated status, but the updated item could not be reloaded.')
  }

  const resolvedUrl = await resolveStorageImageUrl(row.image_path)
  const { item, vaultRecord } = mapVaultRow(row, resolvedUrl)

  if (!vaultRecord) {
    throw new Error('Vault record could not be constructed after checkout.')
  }

  // `complete_vault_checkout` already inserts `item.handed_over` into
  // `public.audit_logs` in the same database transaction.
  return { item, vaultRecord, claimId, claimantId: cleanClaimantId }
}
