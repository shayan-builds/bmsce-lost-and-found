import { supabase } from './supabase'

export const ITEM_IMAGES_BUCKET =
  import.meta.env.VITE_SUPABASE_STORAGE_BUCKET || 'item-images'

export const MAX_ITEM_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export const ALLOWED_ITEM_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
])

const MIME_TO_EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

/**
 * Validate an image file's MIME type and size before uploading to Supabase Storage.
 * Returns null when valid, or a user-facing validation message otherwise.
 */
export function validateItemImageFile(file: File): string | null {
  if (!ALLOWED_ITEM_IMAGE_TYPES.has(file.type)) {
    return 'Unsupported file type. Please upload a PNG, JPG, or WebP image.'
  }
  if (file.size <= 0) {
    return 'The selected image file is empty.'
  }
  if (file.size > MAX_ITEM_IMAGE_SIZE_BYTES) {
    return 'Image exceeds the 5 MB size limit. Please choose a smaller file.'
  }
  return null
}

function getFileExtension(file: File): string {
  const fromMime = MIME_TO_EXTENSION[file.type]
  if (fromMime) return fromMime
  const parts = file.name.split('.')
  const ext = parts.length > 1 ? parts[parts.length - 1].toLowerCase() : ''
  return ext || 'jpg'
}

function createUniqueObjectId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Upload an item image to Supabase Storage under the reporter's user folder
 * and return the permanent Storage object path (not a temporary URL).
 */
export async function uploadItemImage(file: File, userId: string): Promise<string> {
  const validationError = validateItemImageFile(file)
  if (validationError) {
    throw new Error(validationError)
  }

  if (!userId) {
    throw new Error('You must be signed in to upload an item image.')
  }

  const ext = getFileExtension(file)
  const objectPath = `${userId}/${createUniqueObjectId()}.${ext}`

  const { data, error } = await supabase.storage
    .from(ITEM_IMAGES_BUCKET)
    .upload(objectPath, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    })

  if (error || !data?.path) {
    throw new Error(
      error?.message
        ? `Could not upload item image (${error.message}).`
        : 'Could not upload item image to Storage.',
    )
  }

  return data.path
}

/**
 * Resolve a single `items.image_path` value to a displayable URL.
 * Preserves direct http(s) URLs and creates a signed URL for the private
 * Supabase Storage bucket without falling back to public URLs.
 */
export async function resolveStorageImageUrl(
  imagePath: string | null,
): Promise<string | undefined> {
  if (typeof imagePath !== 'string') return undefined
  const trimmed = imagePath.trim()
  if (!trimmed) return undefined
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed
  }

  const { data, error } = await supabase.storage
    .from(ITEM_IMAGES_BUCKET)
    .createSignedUrl(trimmed, 3600)

  if (!error && data?.signedUrl) {
    return data.signedUrl
  }

  return undefined
}

/**
 * Batch-resolve Storage object paths for a list of items to minimize network round-trips.
 * Uses signed URLs only for the private Storage bucket (no public URL fallback).
 */
export async function resolveStorageImageUrls(
  imagePaths: (string | null)[],
): Promise<Map<string, string>> {
  const resolved = new Map<string, string>()
  const storagePaths: string[] = []

  for (const raw of imagePaths) {
    if (typeof raw !== 'string') continue
    const trimmed = raw.trim()
    if (!trimmed) continue
    if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
      resolved.set(trimmed, trimmed)
    } else if (!resolved.has(trimmed) && !storagePaths.includes(trimmed)) {
      storagePaths.push(trimmed)
    }
  }

  if (storagePaths.length === 0) {
    return resolved
  }

  const { data, error } = await supabase.storage
    .from(ITEM_IMAGES_BUCKET)
    .createSignedUrls(storagePaths, 3600)

  if (!error && Array.isArray(data)) {
    for (const entry of data) {
      if (entry.path && entry.signedUrl) {
        resolved.set(entry.path, entry.signedUrl)
      }
    }
  }

  return resolved
}
