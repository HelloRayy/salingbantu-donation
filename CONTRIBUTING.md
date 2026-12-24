# Panduan Kolaborasi Git & Pembagian Tugas — SalingBantu

Dokumen ini menjadi aturan kerja tim (dan instruksi wajib bagi AI coding agent masing-masing anggota) di repo `salingbantu-donation`.

## 1. Pembagian Peran & Kepemilikan Folder (Boundary)

Agar 3 anggota (dan AI agent masing-masing) tidak saling menimpa kode, setiap anggota hanya mengedit folder miliknya sendiri:

### Rayhan — Lead, Gatekeeper `main`, & Area Publik
- **Branch utama yang dikontrol:** `main` (hanya Rayhan yang boleh melakukan merge ke `main`).
- **Tanggung jawab:** Landing Page kampanye aktif, alur donasi ringkas + QRIS simulasi, route Pratinjau (`/preview/$slug`), animasi GSAP/Lenis, dan review akhir sebelum masuk `main`.
- **Folder milik sendiri:**
  - `src/features/landing/` (`components/`, `hooks/`, `services/`, `index.ts`)
  - `src/routes/index.tsx`
  - `src/routes/preview/`

### Rekan Admin — Admin Panel & CMS
- **Tanggung jawab:** Halaman `/admin` (Login Demo + 5 menu sidebar: Ringkasan, Kampanye & CMS, Transaksi Donasi + Ekspor CSV, Penyaluran Dana, Pengaturan & Reset Demo).
- **Folder milik sendiri:**
  - `src/features/admin/` (`components/`, `hooks/`, `services/`, `index.ts`)
  - `src/routes/admin/`

### Rekan Backend / QA / Proposal — Data, Supabase, & Dokumentasi Lomba
- **Tanggung jawab:** Schema SQL Supabase, RLS policy, Auth admin demo, Supabase Storage bucket, seed data awal, QA lintas fitur di `staging`, serta penyusunan dokumen proposal (poin a–k) & video demo.
- **Folder milik sendiri:**
  - `supabase/`
  - `src/lib/`
  - `src/types/`
  - `docs/`

### Aturan File Bersama (`package.json`, `vite.config.*`, `src/components/ui/`, `src/types/`, `src/lib/`)
- Perubahan pada file bersama **wajib koordinasi dulu** di grup tim dan dibuat dalam **PR kecil terpisah** ke `staging` sebelum dipakai cabang fitur lain.
- Jika fitur Landing atau Admin butuh tabel/kolom baru, **ajukan ke Rekan Backend** agar `src/types/` dan `supabase/` diperbarui satu pintu.

## 2. Alur Branch Git (Strict Git Flow)

```text
feat/landing-* ─┐
feat/admin-*   ─┼──► PR ke staging ──► Review AI + QA ──► PR ke main (Gatekeeper: Rayhan)
feat/db-*      ─┤
fix/* / docs/* ─┘
```

- **`main`**: Branch produksi yang sudah tersaring dan siap dinilai juri (auto-deploy ke URL publik Vercel). **Dilarang push langsung ke `main`.**
- **`staging`**: Branch integrasi tempat semua fitur digabungkan dan dites bersama. **Dilarang push langsung ke `staging`.**
- **Branch fitur (wajib dibuat dari `staging` terbaru):**
  - Area Publik / Landing: `feat/landing-<nama-fitur>` (contoh: `feat/landing-hero-campaign`)
  - Area Admin / CMS: `feat/admin-<nama-fitur>` (contoh: `feat/admin-cms-editor`)
  - Area Backend / Supabase: `feat/db-<nama-fitur>` (contoh: `feat/db-schema-donations`)
  - Perbaikan bug: `fix/<area>-<ringkas>` (contoh: `fix/admin-csv-export`)
  - Dokumentasi / proposal: `docs/<ringkas>` (contoh: `docs/validasi-pengguna`)

## 3. Workflow Harian Full AI Agent (Vibecoding Aman)

Setiap kali lo atau tim mulai prompt ke AI agent, ikuti urutan 5 langkah ini:

1. **Sinkronisasi dulu dari `staging`:**
   ```bash
   git checkout staging && git pull origin staging
   git checkout -b feat/<area>-<nama-fitur>
   ```
2. **Kasih konteks wajib ke agent:**
   Minta agent membaca `CONTRIBUTING.md`, `PRD.md`, dan `GLOSSARY.md` sebelum menulis kode. Tegaskan folder mana saja yang **boleh** dan **tidak boleh** disentuh.
3. **1 Fitur Kecil = 1 Branch = 1 PR:**
   Hindari menumpuk 10 fitur dalam satu branch. PR kecil lebih cepat di-review dan minim konflik antar-agent.
4. **Cek Otomatis oleh Agent Sebelum Buka PR:**
   - Pastikan tidak ada file di luar folder kepemilikan yang ikut berubah (`git diff --stat staging...HEAD`).
   - Pastikan `npm run lint` dan `npm run build` lolos tanpa error.
   - Minta agent memeriksa ulang potensi bug/konflik pada diff sebelum push.
5. **Buka Pull Request ke `staging`:**
   Isi template PR yang tersedia. Setelah tergabung dan lolos QA di `staging`, **Rayhan** melakukan merge PR dari `staging` ke `main`.

## 4. Aturan Commit (Conventional Commits)

Gunakan format: `<tipe>(<area>): <pesan singkat>`

- `feat(landing): tambah animasi scroll hero kampanye`
- `feat(admin): tambah form catat penyaluran dana`
- `feat(db): tambah migrasi tabel disbursements dan seed`
- `fix(landing): perbaiki nominal preset QRIS di layar HP`
- `docs: perbarui hasil validasi 3 pengguna di proposal`
- `chore: tambah dependency gsap dan lenis`

## 5. Checklist Sebelum Merge ke `main` (Gatekeeper: Rayhan)

- [ ] Tidak ada error TypeScript, ESLint, atau build gagal.
- [ ] Alur utama donasi (Landing -> Form -> QRIS -> Simulasi Bayar) sinkron dengan data Admin Panel.
- [ ] Tampilan responsif di layar HP dan laptop.
- [ ] Perubahan `staging` -> `main` sudah dites ulang oleh Rekan Backend/QA.
