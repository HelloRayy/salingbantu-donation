const DB_NAME = 'salingbantu-media-db'
const STORE_NAME = 'media-blobs'
const DB_VERSION = 1
const IDB_PREFIX = 'idb://'

const objectUrlCache = new Map<string, string>()

export function isIdbMediaRef(value: string | null | undefined): value is string {
  return typeof value === 'string' && value.startsWith(IDB_PREFIX)
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB tidak tersedia di browser ini.'))
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Gagal membuka IndexedDB.'))
  })
}

async function compressImageFile(
  file: File,
  maxWidth = 1440,
  quality = 0.84,
): Promise<Blob> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File harus berupa gambar (JPG, PNG, atau WebP).')
  }

  // Skip canvas re-encode for SVGs or very small files (< 180 KB)
  if (file.type === 'image/svg+xml' || file.size < 180 * 1024) {
    return file
  }

  return new Promise((resolve) => {
    const img = new Image()
    const tempUrl = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(tempUrl)
      const scale = img.width > maxWidth ? maxWidth / img.width : 1
      const width = Math.max(1, Math.round(img.width * scale))
      const height = Math.max(1, Math.round(img.height * scale))

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        resolve(file)
        return
      }

      ctx.drawImage(img, 0, 0, width, height)
      const targetMime = file.type === 'image/png' ? 'image/webp' : 'image/jpeg'
      canvas.toBlob(
        (blob) => {
          resolve(blob && blob.size < file.size ? blob : file)
        },
        targetMime,
        quality,
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(tempUrl)
      resolve(file)
    }

    img.src = tempUrl
  })
}

export async function saveImageToLocalMedia(file: File): Promise<string> {
  const compressed = await compressImageFile(file)
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  const key = `${IDB_PREFIX}${id}`

  const db = await openMediaDb()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(compressed, key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Gagal menyimpan gambar lokal.'))
  })

  const objectUrl = URL.createObjectURL(compressed)
  objectUrlCache.set(key, objectUrl)
  return key
}

export async function resolveMediaUrl(ref: string | null | undefined): Promise<string | null> {
  if (!ref) return null
  if (!isIdbMediaRef(ref)) return ref

  const cached = objectUrlCache.get(ref)
  if (cached) return cached

  try {
    const db = await openMediaDb()
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const req = tx.objectStore(STORE_NAME).get(ref)
      req.onsuccess = () => resolve(req.result as Blob | undefined)
      req.onerror = () => reject(req.error)
    })

    if (!blob) return null
    const objectUrl = URL.createObjectURL(blob)
    objectUrlCache.set(ref, objectUrl)
    return objectUrl
  } catch {
    return null
  }
}

export async function resolveMediaUrls(refs: string[]): Promise<string[]> {
  const resolved = await Promise.all(refs.map((ref) => resolveMediaUrl(ref)))
  return resolved.filter((item): item is string => Boolean(item))
}

export async function deleteLocalMedia(ref: string | null | undefined): Promise<void> {
  if (!isIdbMediaRef(ref)) return

  const cached = objectUrlCache.get(ref)
  if (cached) {
    URL.revokeObjectURL(cached)
    objectUrlCache.delete(ref)
  }

  try {
    const db = await openMediaDb()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).delete(ref)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } catch {
    // Ignore cleanup errors if DB is unavailable
  }
}

export async function clearAllLocalMedia(): Promise<void> {
  for (const url of objectUrlCache.values()) {
    URL.revokeObjectURL(url)
  }
  objectUrlCache.clear()

  try {
    const db = await openMediaDb()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).clear()
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } catch {
    // Ignore cleanup errors if DB is unavailable
  }
}
