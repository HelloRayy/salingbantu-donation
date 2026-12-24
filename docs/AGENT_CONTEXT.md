# Context Ringkas Proyek — SalingBantu (Wajib Dibaca AI Agent)

Dokumen ini adalah ringkasan konteks tunggal agar setiap AI coding agent langsung memahami proyek **SalingBantu** tanpa menebak-nebak atau menyimpang dari keputusan tim.

## 1. Tujuan & Batas Lomba
- **Lomba:** IT Competition 9.0 (Dinusfest 2027) — Kategori Siswa SMA/SMK.
- **Tema:** Sektor Pelayanan Masyarakat (Public Service).
- **Deadline:** 6 Januari 2027 (konfirmasi CP panitia untuk selisih 6 Jan vs 10 Jan 2027 pukul 23.59 WIB).
- **Syarat Penting Panitia:**
  - Web harus responsif, bebas error, dan di-deploy publik (Vercel).
  - Repo GitHub wajib publik, memiliki `README.md`, dan riwayat commit bertahap.
  - Wajib ada deklarasi penggunaan AI di proposal (poin k).
  - Jika ada login (seperti `/admin`), wajib sediakan akun/akses demo bagi juri.

## 2. Produk yang Dikunci: SalingBantu
- **Fokus:** Platform donasi **uang** berbasis kampanye dengan pengalaman landing page interaktif/dramatis (terinspirasi alur form + QR dari `powa.snp.agency`) + **Admin Panel & CMS fleksibel**.
- **Bukan "Posko" & Bukan "Donasi Barang":** Jangan memakai istilah atau fitur logistik barang/posko. Gunakan istilah baku di `GLOSSARY.md` (**Kampanye**, **Kampanye Utama**, **Donatur**, **Transaksi Donasi**, **Penyaluran Dana**, **Saldo Belum Disalurkan**, **Draf / Pratinjau / Terbit / Arsip**).
- **Alur Publik (`/`):**
  - 1 **Kampanye Utama Aktif** di Landing Page (hero gambar, cerita, warna aksen tema bencana, target vs terkumpul, galeri) + daftar kampanye lain/arsip di bawahnya.
  - Ringkasan transparansi **Penyaluran Dana** (nominal, tujuan, tanggal, bukti foto).
  - Form donasi ringkas: hanya **Nominal** + **Nama (atau toggle Anonim)** -> muncul **QRIS simulasi** + tombol **"Simulasi Sudah Bayar"** -> status langsung `confirmed` dan otomatis masuk ke statistik Admin.
- **Alur Admin Panel & CMS (`/admin`):**
  - Login Demo dengan tombol **"Masuk Cepat sebagai Admin Juri"**.
  - 5 menu sidebar:
    1. **Ringkasan (Overview):** KPI total dana, jumlah donatur, saldo belum disalurkan, kampanye aktif, grafik tren donasi.
    2. **Kampanye & CMS:** CRUD multi-kampanye, toggle *Jadikan Kampanye Utama*, editor CMS terstruktur (hero, cerita, target, warna aksen, upload gambar hero & galeri ke Supabase Storage, info QRIS/rekening).
    3. **Transaksi Donasi:** tabel donatur, cari/filter kode transaksi & status, ubah status manual, **Ekspor CSV**.
    4. **Penyaluran Dana:** catat distribusi dana + upload foto bukti -> otomatis mengurangi **Saldo Belum Disalurkan**.
    5. **Pengaturan & Reset Demo:** kelola info QRIS/rekening default + tombol **Reset Data ke Awal**.
- **Workflow Preview CMS:**
  - Perubahan CMS disimpan sebagai **Draf** (`draft_payload`).
  - Tombol **Preview Landing Page** membuka route `/preview/[slug]` (pengganti sementara `preview.domain.com` selama menggunakan domain `*.vercel.app`).
  - Tombol **Publikasikan** mendorong versi Draf ke halaman publik utama.

## 3. Stack Teknologi
- **Frontend:** TanStack Start + SolidJS + TypeScript + Vite + Tailwind CSS v4.
- **Package Manager & Linter:** `pnpm` + ESLint.
- **Komponen UI & Ikon:** `@kobalte/core` (shadcn-style SolidJS) + `lucide-solid`.
- **Animasi (Landing Page):** `gsap` + `ScrollTrigger`, `lenis`.
- **Backend:** Supabase (PostgreSQL Database, Auth, Storage).
- **Hosting:** Vercel.

## 4. Peta Folder & Kepemilikan Role
- **Landing / Publik (Rayhan — Gatekeeper `main`):** `src/routes/index.tsx`, `src/routes/preview/`, `src/components/landing/`, `src/components/donation/`
- **Admin Panel & CMS:** `src/routes/admin/`, `src/components/admin/`
- **Backend / QA / Proposal:** `supabase/`, `src/lib/`, `src/types/`, `docs/`

## 5. Model Data Supabase (Konseptual)
- `campaigns`: `id`, `slug`, `status` (`draft` | `published` | `archived`), `is_featured`, `title`, `subtitle`, `story`, `accent_color`, `target_amount`, `hero_image_url`, `gallery_urls`, `draft_payload` (JSON), `created_at`, `updated_at`
- `donations`: `id`, `transaction_code`, `campaign_id`, `donor_name`, `is_anonymous`, `amount`, `status` (`pending` | `confirmed` | `cancelled`), `created_at`
- `disbursements`: `id`, `campaign_id`, `title`, `description`, `amount`, `proof_image_url`, `disbursed_at`, `created_at`
- `site_settings`: `id`, `qris_image_url`, `bank_account_info`, `updated_at`

## 6. Dokumen Rujukan Lengkap
- [PRD.md](../PRD.md) — spesifikasi produk lengkap
- [GLOSSARY.md](../GLOSSARY.md) — istilah domain baku
- [CONTRIBUTING.md](../CONTRIBUTING.md) — pembagian role & Strict Git Flow
- [AGENTS.md](../AGENTS.md) — aturan wajib & konfirmasi strict untuk AI agent
- [ADR 0001](./adr/0001-supabase-dan-workflow-cms.md) — alasan arsitektur Supabase & workflow CMS
