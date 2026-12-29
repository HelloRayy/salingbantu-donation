import type { Campaign, Disbursement, Donation, SiteSettings } from '~/types/database'

export interface LocalCmsDatabase {
  campaigns: Campaign[]
  donations: Donation[]
  disbursements: Disbursement[]
  siteSettings: SiteSettings
}

const DEFAULT_GALLERY = [
  '/assets/powa/gallery-1.jpg',
  '/assets/powa/gallery-2.jpg',
  '/assets/powa/gallery-3.jpg',
  '/assets/powa/gallery-4.jpg',
  '/assets/powa/gallery-5.jpg',
  '/assets/powa/gallery-6.jpg',
  '/assets/powa/gallery-7.jpg',
]

export function createInitialSeedData(): LocalCmsDatabase {
  const now = new Date().toISOString()

  const campaigns: Campaign[] = [
    {
      id: 'cmp-banjir-sumatra',
      slug: 'tanggap-banjir-sumatra',
      status: 'published',
      is_featured: true,
      title: 'BANTU + PULIHKAN',
      subtitle: 'TANGGAP DARURAT BANJIR SUMATRA',
      story:
        'Ribuan warga terdampak banjir bandang membutuhkan air bersih, makanan hangat, selimut, dan layanan medis darurat. Setiap donasi uang yang masuk dicatat terbuka dan langsung disalurkan ke titik pengungsian prioritas.',
      gallery_headline: 'bersama kita pulihkan harapan',
      accent_color: '#2563eb',
      target_amount: 150000000,
      hero_image_url: '/assets/powa/hero.jpeg',
      gallery_urls: [...DEFAULT_GALLERY],
      draft_payload: null,
      created_at: '2026-12-18T08:00:00.000Z',
      updated_at: now,
    },
    {
      id: 'cmp-karhutla-kalimantan',
      slug: 'pulihkan-hutan-kalimantan',
      status: 'published',
      is_featured: false,
      title: 'JAGA + NAFAS',
      subtitle: 'DARURAT ASAP & KEBAKARAN HUTAN',
      story:
        'Kabut asap pekat mengancam kesehatan anak-anak dan lansia di sekitar titik api. Dana terkumpul dipakai untuk pengadaan masker N95, ruang oksigen darurat, serta logistik relawan pemadam di lapangan.',
      gallery_headline: 'udara bersih hak setiap warga',
      accent_color: '#ea580c',
      target_amount: 120000000,
      hero_image_url: '/assets/powa/gallery-4.jpg',
      gallery_urls: [
        '/assets/powa/gallery-4.jpg',
        '/assets/powa/gallery-5.jpg',
        '/assets/powa/gallery-6.jpg',
        '/assets/powa/gallery-7.jpg',
        '/assets/powa/gallery-1.jpg',
      ],
      draft_payload: null,
      created_at: '2026-12-20T09:30:00.000Z',
      updated_at: now,
    },
    {
      id: 'cmp-sekolah-pelosok',
      slug: 'renovasi-sekolah-pelosok',
      status: 'archived',
      is_featured: false,
      title: 'BANGUN + HARAPAN',
      subtitle: 'RENOVASI RUANG KELAS PELOSOK',
      story:
        'Program pemulihan atap dan ruang belajar untuk 3 sekolah dasar terdampak gempa ringan telah selesai dilaksanakan berkat dukungan ratusan donatur SalingBantu.',
      gallery_headline: 'pendidikan aman untuk semua',
      accent_color: '#059669',
      target_amount: 80000000,
      hero_image_url: '/assets/powa/gallery-2.jpg',
      gallery_urls: [
        '/assets/powa/gallery-2.jpg',
        '/assets/powa/gallery-3.jpg',
        '/assets/powa/gallery-6.jpg',
      ],
      draft_payload: null,
      created_at: '2026-11-28T07:15:00.000Z',
      updated_at: '2026-12-15T14:00:00.000Z',
    },
  ]

  const donations: Donation[] = [
    {
      id: 'don-001',
      transaction_code: 'SB-20261228-001',
      campaign_id: 'cmp-banjir-sumatra',
      donor_name: 'Nadia Kusuma',
      is_anonymous: false,
      amount: 500000,
      status: 'confirmed',
      created_at: '2026-12-28T09:15:00.000Z',
    },
    {
      id: 'don-002',
      transaction_code: 'SB-20261228-002',
      campaign_id: 'cmp-banjir-sumatra',
      donor_name: 'Anonim',
      is_anonymous: true,
      amount: 1000000,
      status: 'confirmed',
      created_at: '2026-12-28T08:40:00.000Z',
    },
    {
      id: 'don-003',
      transaction_code: 'SB-20261227-019',
      campaign_id: 'cmp-banjir-sumatra',
      donor_name: 'Raka Pratama',
      is_anonymous: false,
      amount: 250000,
      status: 'confirmed',
      created_at: '2026-12-27T16:20:00.000Z',
    },
    {
      id: 'don-004',
      transaction_code: 'SB-20261227-014',
      campaign_id: 'cmp-karhutla-kalimantan',
      donor_name: 'Komunitas Pecinta Alam',
      is_anonymous: false,
      amount: 2500000,
      status: 'confirmed',
      created_at: '2026-12-27T11:05:00.000Z',
    },
    {
      id: 'don-005',
      transaction_code: 'SB-20261226-008',
      campaign_id: 'cmp-banjir-sumatra',
      donor_name: 'Dimas Wijaya',
      is_anonymous: false,
      amount: 150000,
      status: 'pending',
      created_at: '2026-12-26T19:45:00.000Z',
    },
    {
      id: 'don-006',
      transaction_code: 'SB-20261226-003',
      campaign_id: 'cmp-karhutla-kalimantan',
      donor_name: 'Anonim',
      is_anonymous: true,
      amount: 750000,
      status: 'confirmed',
      created_at: '2026-12-26T10:12:00.000Z',
    },
    {
      id: 'don-007',
      transaction_code: 'SB-20261225-021',
      campaign_id: 'cmp-banjir-sumatra',
      donor_name: 'Siti Rahmawati',
      is_anonymous: false,
      amount: 3500000,
      status: 'confirmed',
      created_at: '2026-12-25T14:30:00.000Z',
    },
    {
      id: 'don-008',
      transaction_code: 'SB-20261224-011',
      campaign_id: 'cmp-sekolah-pelosok',
      donor_name: 'Budi Santoso',
      is_anonymous: false,
      amount: 1200000,
      status: 'confirmed',
      created_at: '2026-12-24T09:00:00.000Z',
    },
  ]

  const disbursements: Disbursement[] = [
    {
      id: 'dsb-001',
      campaign_id: 'cmp-banjir-sumatra',
      title: 'Distribusi 400 Paket Sembako & Air Bersih',
      description:
        'Penyaluran tahap pertama untuk 400 kepala keluarga di Kecamatan Lubuk Sikaping.',
      amount: 2250000,
      proof_image_url: '/assets/powa/gallery-1.jpg',
      disbursed_at: '2026-12-27',
      created_at: '2026-12-27T17:00:00.000Z',
    },
    {
      id: 'dsb-002',
      campaign_id: 'cmp-karhutla-kalimantan',
      title: 'Pengadaan 1.000 Masker N95 & Tabung Oksigen',
      description:
        'Diserahkan langsung ke puskesmas darurat dan tim relawan lapangan.',
      amount: 1500000,
      proof_image_url: '/assets/powa/gallery-5.jpg',
      disbursed_at: '2026-12-26',
      created_at: '2026-12-26T15:30:00.000Z',
    },
  ]

  const siteSettings: SiteSettings = {
    id: 1,
    qris_image_url: null,
    bank_account_info: 'BCA 1234567890 a.n. Yayasan SalingBantu (Rekening Demo Lomba)',
    updated_at: now,
  }

  return {
    campaigns,
    donations,
    disbursements,
    siteSettings,
  }
}
