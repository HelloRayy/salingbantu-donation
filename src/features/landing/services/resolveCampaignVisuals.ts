import type { Campaign } from '~/types/database'
import { resolveMediaUrl, resolveMediaUrls } from '~/features/admin/services/localMediaStore'

export interface ResolvedCampaignVisuals {
  slug: string
  title: string
  subtitle: string
  story: string
  galleryHeadline: string
  accentColor: string
  targetAmount: number
  heroImage: string
  galleryImages: { src: string; alt: string }[]
  preloaderImages: string[]
  mosaicImages: string[]
  hasDraftChanges: boolean
}

const FALLBACK_HERO = '/assets/powa/hero.jpeg'
const FALLBACK_GALLERY = [
  '/assets/powa/gallery-1.jpg',
  '/assets/powa/gallery-2.jpg',
  '/assets/powa/gallery-3.jpg',
  '/assets/powa/gallery-4.jpg',
  '/assets/powa/gallery-5.jpg',
  '/assets/powa/gallery-6.jpg',
  '/assets/powa/gallery-7.jpg',
]

function fillToLength(items: string[], length: number, fallback: string): string[] {
  const pool = items.length > 0 ? items : [fallback]
  const out: string[] = []
  for (let i = 0; i < length; i += 1) {
    out.push(pool[i % pool.length])
  }
  return out
}

export async function resolveCampaignVisuals(
  campaign: Campaign | null,
  mode: 'live' | 'draft' = 'live',
): Promise<ResolvedCampaignVisuals> {
  if (!campaign) {
    return {
      slug: 'kampanye-utama',
      title: 'BANTU + PULIHKAN',
      subtitle: 'TANGGAP DARURAT BENCANA INDONESIA',
      story:
        'Setiap donasi uang yang masuk dicatat terbuka dan langsung disalurkan ke titik pengungsian prioritas.',
      galleryHeadline: 'bersama kita pulihkan harapan',
      accentColor: '#a133ff',
      targetAmount: 150000000,
      heroImage: FALLBACK_HERO,
      galleryImages: FALLBACK_GALLERY.map((src, i) => ({
        src,
        alt: `Dokumentasi kampanye ${i + 1}`,
      })),
      preloaderImages: [FALLBACK_HERO, ...FALLBACK_GALLERY, FALLBACK_GALLERY[0]],
      mosaicImages: [
        FALLBACK_GALLERY[0],
        FALLBACK_GALLERY[1],
        FALLBACK_GALLERY[2],
        FALLBACK_GALLERY[3],
        FALLBACK_HERO,
        FALLBACK_GALLERY[4],
        FALLBACK_GALLERY[5],
        FALLBACK_GALLERY[6],
        FALLBACK_GALLERY[0],
      ],
      hasDraftChanges: false,
    }
  }

  const useDraft = mode === 'draft' && campaign.draft_payload !== null
  const src = useDraft && campaign.draft_payload ? campaign.draft_payload : campaign

  const resolvedHero = (await resolveMediaUrl(src.hero_image_url)) || FALLBACK_HERO
  const resolvedGalleryRaw = await resolveMediaUrls(src.gallery_urls ?? [])
  const galleryPool = resolvedGalleryRaw.length > 0 ? resolvedGalleryRaw : FALLBACK_GALLERY

  // Ensure 7 cards for IntroSnapGallery 3D flip
  const sevenGallery = fillToLength(galleryPool, 7, resolvedHero)

  // Preloader frame 0 MUST match heroImage for seamless waterfall landing
  const preloaderTail = fillToLength(galleryPool, 8, resolvedHero)
  const preloaderImages = [resolvedHero, ...preloaderTail]

  // 3x3 mosaic has heroImage dead-center at index 4
  const eightAround = fillToLength(galleryPool, 8, resolvedHero)
  const mosaicImages = [
    eightAround[0],
    eightAround[1],
    eightAround[2],
    eightAround[3],
    resolvedHero,
    eightAround[4],
    eightAround[5],
    eightAround[6],
    eightAround[7],
  ]

  return {
    slug: campaign.slug,
    title: src.title?.trim() || 'BANTU + PULIHKAN',
    subtitle: src.subtitle?.trim() || 'TANGGAP DARURAT BENCANA',
    story: src.story?.trim() || '',
    galleryHeadline: src.gallery_headline?.trim() || 'bersama kita pulihkan harapan',
    accentColor: src.accent_color || '#a133ff',
    targetAmount: src.target_amount || 0,
    heroImage: resolvedHero,
    galleryImages: sevenGallery.map((url, idx) => ({
      src: url,
      alt: `${src.title || 'Kampanye'} dokumentasi ${idx + 1}`,
    })),
    preloaderImages,
    mosaicImages,
    hasDraftChanges: campaign.draft_payload !== null,
  }
}
