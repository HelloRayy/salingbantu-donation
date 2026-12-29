import type {
  Campaign,
  CampaignDraftPayload,
  CampaignStatus,
  Disbursement,
  Donation,
  DonationStatus,
  SiteSettings,
} from '~/types/database'
import { clearAllLocalMedia } from './localMediaStore'
import { createInitialSeedData, type LocalCmsDatabase } from './localSeedData'

const DB_STORAGE_KEY = 'salingbantu_cms_db_v1'
const AUTH_STORAGE_KEY = 'salingbantu_admin_auth_v1'
const CHANNEL_NAME = 'salingbantu-cms-sync'

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function broadcastUpdate(): void {
  if (typeof window === 'undefined') return
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME)
      ch.postMessage({ type: 'cms-updated', at: Date.now() })
      ch.close()
    }
  } catch {
    // Ignore broadcast channel errors in restricted contexts
  }
}

export function subscribeCmsUpdates(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {}

  const onStorage = (e: StorageEvent) => {
    if (e.key === DB_STORAGE_KEY || e.key === null) {
      callback()
    }
  }
  window.addEventListener('storage', onStorage)

  let ch: BroadcastChannel | null = null
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      ch = new BroadcastChannel(CHANNEL_NAME)
      ch.onmessage = () => callback()
    }
  } catch {
    ch = null
  }

  return () => {
    window.removeEventListener('storage', onStorage)
    ch?.close()
  }
}

function readDb(): LocalCmsDatabase {
  if (!canUseStorage()) {
    return createInitialSeedData()
  }

  const raw = window.localStorage.getItem(DB_STORAGE_KEY)
  if (!raw) {
    const seeded = createInitialSeedData()
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seeded))
    return seeded
  }

  try {
    const parsed = JSON.parse(raw) as Partial<LocalCmsDatabase>
    if (!Array.isArray(parsed.campaigns)) {
      throw new Error('Invalid local DB shape')
    }
    const fallback = createInitialSeedData()
    return {
      campaigns: parsed.campaigns,
      donations: Array.isArray(parsed.donations) ? parsed.donations : fallback.donations,
      disbursements: Array.isArray(parsed.disbursements)
        ? parsed.disbursements
        : fallback.disbursements,
      siteSettings: parsed.siteSettings ?? fallback.siteSettings,
    }
  } catch {
    const seeded = createInitialSeedData()
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seeded))
    return seeded
  }
}

function writeDb(db: LocalCmsDatabase): void {
  if (!canUseStorage()) return
  window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db))
  broadcastUpdate()
}

function makeId(prefix: string): string {
  const suffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10)
  return `${prefix}-${suffix}`
}

export function slugifyCampaignTitle(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || `kampanye-${Date.now().toString(36)}`
}

// --- Demo Auth ---

export function isDemoAdminAuthenticated(): boolean {
  if (!canUseStorage()) return false
  return window.localStorage.getItem(AUTH_STORAGE_KEY) === 'authenticated'
}

export function signInDemoAdmin(): void {
  if (!canUseStorage()) return
  window.localStorage.setItem(AUTH_STORAGE_KEY, 'authenticated')
}

export function signOutDemoAdmin(): void {
  if (!canUseStorage()) return
  window.localStorage.removeItem(AUTH_STORAGE_KEY)
}

// --- Campaigns & CMS ---

export function listCampaigns(): Campaign[] {
  return readDb().campaigns
}

export function getCampaignBySlug(slug: string): Campaign | null {
  const db = readDb()
  if (slug === 'kampanye-utama') {
    return (
      db.campaigns.find((c) => c.is_featured) ??
      db.campaigns.find((c) => c.status === 'published') ??
      db.campaigns[0] ??
      null
    )
  }
  return db.campaigns.find((c) => c.slug === slug) ?? null
}

export function getFeaturedPublishedCampaign(): Campaign | null {
  const db = readDb()
  return (
    db.campaigns.find((c) => c.is_featured && c.status === 'published') ??
    db.campaigns.find((c) => c.status === 'published') ??
    db.campaigns[0] ??
    null
  )
}

export interface CreateCampaignInput {
  title: string
  subtitle: string
  story: string
  gallery_headline?: string
  accent_color: string
  target_amount: number
  hero_image_url: string | null
  gallery_urls: string[]
  slug?: string
}

export function createCampaign(input: CreateCampaignInput): Campaign {
  const db = readDb()
  const now = new Date().toISOString()
  let slug = slugifyCampaignTitle(input.slug || input.title)
  if (db.campaigns.some((c) => c.slug === slug)) {
    slug = `${slug}-${Date.now().toString(36).slice(-4)}`
  }

  const draft: CampaignDraftPayload = {
    title: input.title,
    subtitle: input.subtitle,
    story: input.story,
    gallery_headline: input.gallery_headline || 'bersama kita bisa membantu',
    accent_color: input.accent_color,
    target_amount: input.target_amount,
    hero_image_url: input.hero_image_url,
    gallery_urls: [...input.gallery_urls],
  }

  const campaign: Campaign = {
    id: makeId('cmp'),
    slug,
    status: 'draft',
    is_featured: false,
    ...draft,
    draft_payload: draft,
    created_at: now,
    updated_at: now,
  }

  db.campaigns = [campaign, ...db.campaigns]
  writeDb(db)
  return campaign
}

export function saveCampaignDraft(
  campaignId: string,
  draft: CampaignDraftPayload,
): Campaign | null {
  const db = readDb()
  const now = new Date().toISOString()
  let updated: Campaign | null = null

  db.campaigns = db.campaigns.map((c) => {
    if (c.id !== campaignId) return c
    updated = {
      ...c,
      draft_payload: { ...draft, gallery_urls: [...draft.gallery_urls] },
      updated_at: now,
    }
    return updated
  })

  if (updated) writeDb(db)
  return updated
}

export function publishCampaignDraft(
  campaignId: string,
  draftOverride?: CampaignDraftPayload,
): Campaign | null {
  const db = readDb()
  const now = new Date().toISOString()
  let updated: Campaign | null = null

  db.campaigns = db.campaigns.map((c) => {
    if (c.id !== campaignId) return c
    const source = draftOverride ?? c.draft_payload ?? {
      title: c.title,
      subtitle: c.subtitle,
      story: c.story,
      gallery_headline: c.gallery_headline,
      accent_color: c.accent_color,
      target_amount: c.target_amount,
      hero_image_url: c.hero_image_url,
      gallery_urls: c.gallery_urls,
    }

    updated = {
      ...c,
      title: source.title,
      subtitle: source.subtitle,
      story: source.story,
      gallery_headline: source.gallery_headline ?? c.gallery_headline,
      accent_color: source.accent_color,
      target_amount: source.target_amount,
      hero_image_url: source.hero_image_url,
      gallery_urls: [...source.gallery_urls],
      status: 'published',
      draft_payload: null,
      updated_at: now,
    }
    return updated
  })

  if (updated) writeDb(db)
  return updated
}

export function setFeaturedCampaign(campaignId: string): Campaign[] {
  const db = readDb()
  const now = new Date().toISOString()

  db.campaigns = db.campaigns.map((c) => {
    if (c.id === campaignId) {
      return {
        ...c,
        is_featured: true,
        status: c.status === 'archived' ? 'published' : c.status,
        updated_at: now,
      }
    }
    if (c.is_featured) {
      return { ...c, is_featured: false, updated_at: now }
    }
    return c
  })

  writeDb(db)
  return db.campaigns
}

export function updateCampaignStatus(campaignId: string, status: CampaignStatus): Campaign[] {
  const db = readDb()
  const now = new Date().toISOString()

  db.campaigns = db.campaigns.map((c) => {
    if (c.id !== campaignId) return c
    return {
      ...c,
      status,
      is_featured: status === 'archived' ? false : c.is_featured,
      updated_at: now,
    }
  })

  writeDb(db)
  return db.campaigns
}

export function deleteCampaign(campaignId: string): Campaign[] {
  const db = readDb()
  db.campaigns = db.campaigns.filter((c) => c.id !== campaignId)
  if (db.campaigns.length > 0 && !db.campaigns.some((c) => c.is_featured)) {
    const firstPublished = db.campaigns.find((c) => c.status === 'published')
    if (firstPublished) {
      firstPublished.is_featured = true
    }
  }
  writeDb(db)
  return db.campaigns
}

// --- Donations ---

export function listDonations(): Donation[] {
  return readDb().donations
}

export function updateDonationStatus(donationId: string, status: DonationStatus): Donation[] {
  const db = readDb()
  db.donations = db.donations.map((d) => (d.id === donationId ? { ...d, status } : d))
  writeDb(db)
  return db.donations
}

export function exportDonationsCsv(donations: Donation[], campaigns: Campaign[]): void {
  if (typeof window === 'undefined') return
  const campaignMap = new Map(campaigns.map((c) => [c.id, c.title]))
  const headers = ['Kode Transaksi', 'Kampanye', 'Donatur', 'Nominal (IDR)', 'Status', 'Waktu']
  const rows = donations.map((d) => [
    d.transaction_code,
    campaignMap.get(d.campaign_id) ?? d.campaign_id,
    d.is_anonymous ? 'Anonim' : d.donor_name,
    String(d.amount),
    d.status,
    d.created_at,
  ])

  const escapeCsv = (cell: string) => `"${cell.replace(/"/g, '""')}"`
  const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `salingbantu-donasi-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

// --- Disbursements ---

export function listDisbursements(): Disbursement[] {
  return readDb().disbursements
}

export interface CreateDisbursementInput {
  campaign_id: string
  title: string
  description: string
  amount: number
  proof_image_url: string | null
  disbursed_at: string
}

export function createDisbursement(input: CreateDisbursementInput): Disbursement {
  const db = readDb()
  const item: Disbursement = {
    id: makeId('dsb'),
    campaign_id: input.campaign_id,
    title: input.title,
    description: input.description,
    amount: input.amount,
    proof_image_url: input.proof_image_url,
    disbursed_at: input.disbursed_at,
    created_at: new Date().toISOString(),
  }
  db.disbursements = [item, ...db.disbursements]
  writeDb(db)
  return item
}

export function deleteDisbursement(disbursementId: string): Disbursement[] {
  const db = readDb()
  db.disbursements = db.disbursements.filter((d) => d.id !== disbursementId)
  writeDb(db)
  return db.disbursements
}

// --- Site Settings & Reset ---

export function getSiteSettings(): SiteSettings {
  return readDb().siteSettings
}

export function updateSiteSettings(input: {
  qris_image_url: string | null
  bank_account_info: string
}): SiteSettings {
  const db = readDb()
  db.siteSettings = {
    ...db.siteSettings,
    qris_image_url: input.qris_image_url,
    bank_account_info: input.bank_account_info,
    updated_at: new Date().toISOString(),
  }
  writeDb(db)
  return db.siteSettings
}

export async function resetAllDemoData(): Promise<LocalCmsDatabase> {
  await clearAllLocalMedia()
  const seeded = createInitialSeedData()
  writeDb(seeded)
  return seeded
}
