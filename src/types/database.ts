export type CampaignStatus = 'draft' | 'published' | 'archived'
export type DonationStatus = 'pending' | 'confirmed' | 'cancelled'

export interface CampaignDraftPayload {
  title: string
  subtitle: string
  story: string
  gallery_headline?: string
  accent_color: string
  target_amount: number
  hero_image_url: string | null
  gallery_urls: string[]
}

export interface Campaign {
  id: string
  slug: string
  status: CampaignStatus
  is_featured: boolean
  title: string
  subtitle: string
  story: string
  gallery_headline?: string
  accent_color: string
  target_amount: number
  hero_image_url: string | null
  gallery_urls: string[]
  draft_payload: CampaignDraftPayload | null
  created_at: string
  updated_at: string
}

export interface Donation {
  id: string
  transaction_code: string
  campaign_id: string
  donor_name: string
  is_anonymous: boolean
  amount: number
  status: DonationStatus
  created_at: string
}

export interface Disbursement {
  id: string
  campaign_id: string
  title: string
  description: string
  amount: number
  proof_image_url: string | null
  disbursed_at: string
  created_at: string
}

export interface SiteSettings {
  id: number
  qris_image_url: string | null
  bank_account_info: string
  updated_at: string
}
