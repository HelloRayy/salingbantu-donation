# PRD: SalingBantu — Platform Donasi Kampanye & CMS Fleksibel (ITC 9.0)

## 1. Ringkasan Produk
**SalingBantu** adalah platform web penggalangan donasi **uang** berbasis kampanye dengan pengalaman landing page interaktif dan dramatis (terinspirasi alur form + QR dari `powa.snp.agency`), dilengkapi **Admin Panel & CMS fleksibel**. Admin dapat mengganti seluruh konten, gambar, dan tema warna landing page sesuai jenis bencana atau program yang sedang aktif (contoh: Kebakaran Hutan, Banjir, Gempa), serta mengelola transparansi penyaluran dana.

- **Target Lomba:** IT Competition 9.0 (Dinusfest 2027) — Kategori Siswa SMA/SMK.
- **Tema Lomba:** Sektor Pelayanan Masyarakat (Public Service).
- **Nama Aplikasi:** SalingBantu (`saling-bantu`).
- **Deadline:** 6 Januari 2027 (konfirmasi CP untuk selisih 6 Jan vs 10 Jan 2027 pukul 23.59 WIB).

## 2. Stack Teknologi yang Disepakati
- **Framework & Bahasa:** TanStack Start + SolidJS + TypeScript + Vite.
- **Package Manager & Linter:** `pnpm` + ESLint.
- **Styling & Komponen UI:** Tailwind CSS v4 + `@kobalte/core` (komponen headless/shadcn-style untuk SolidJS) + `lucide-solid`.
- **Animasi (Gaya `powa.snp.agency`):**
  - `gsap` + `ScrollTrigger` untuk animasi berbasis scroll dan transisi dramatis di landing page.
  - `lenis` untuk smooth scrolling.
  - CSS/WAAPI & Solid transition untuk micro-interaction UI, modal form donasi, QRIS, dan tab Admin.
- **Backend & Penyimpanan:** Supabase (PostgreSQL Database, Auth untuk Admin, dan Storage untuk upload gambar hero, galeri, serta bukti penyaluran).
- **Grafik:** `chart.js` / `echarts` (atau SVG ringan untuk kompatibilitas native SolidJS).
- **Hosting:** Vercel.

## 3. Pengguna & Akses
1. **Donatur (Publik):**
   - Tidak perlu login atau membuat akun.
   - Melihat 1 Kampanye Utama Aktif, daftar kampanye lain/arsip, laporan penyaluran dana, dan melakukan donasi via form ringkas + QRIS.
2. **Admin (CMS & Dashboard):**
   - Mengakses `/admin` melalui halaman **Login Demo** dengan tombol **"Masuk Cepat sebagai Admin Juri"** (kredensial otomatis terisi) agar juri mudah mencoba seluruh fitur.

## 4. Fitur Utama Sisi Publik

### 4.1 Landing Page Kampanye (Beranda `/`)
- Menampilkan **1 Kampanye Utama Aktif** secara penuh (hero gambar, judul, cerita, warna aksen tema bencana, progres dana terkumpul vs target, dan galeri dokumentasi).
- Menampilkan **daftar kampanye lain / arsip** di bawah kampanye utama.
- Menampilkan **ringkasan transparansi penyaluran dana** (nominal, tujuan, tanggal, dan bukti foto yang diinput Admin).
- Desain detail/eksplorasi visual landing page dikerjakan pada fase UI.

### 4.2 Alur Donasi Uang (Form Ringkas + QRIS)
1. Donatur menekan tombol donasi dari kampanye aktif.
2. Form ringkas (hanya 2 input utama):
   - **Nominal Donasi** (pilihan preset + input bebas).
   - **Nama Donatur** (dengan opsi toggle **Anonim**).
3. Setelah submit, sistem membuat **Kode Transaksi unik** dan menampilkan **QRIS simulasi**.
4. Tersedia tombol **"Simulasi Sudah Bayar"** agar juri/penguji dapat langsung menyelesaikan transaksi dalam 1 klik.
5. Status transaksi berubah menjadi **Terkonfirmasi**, tampil bukti transaksi, dan angka total donasi pada Landing Page serta statistik Admin langsung ter-update.

## 5. Fitur Utama Admin Panel & CMS (`/admin`)

Admin Panel memiliki **5 menu utama di sidebar**:

1. **Ringkasan (Overview):**
   - Kartu KPI: Total Dana Terkumpul, Jumlah Donatur, Saldo Belum Disalurkan, dan Kampanye Aktif.
   - Grafik tren donasi harian/mingguan (`recharts`).
   - Daftar ringkas transaksi terbaru.

2. **Kampanye & CMS:**
   - CRUD multi-kampanye (Tambah, Edit, Arsipkan, Hapus).
   - Toggle **"Jadikan Kampanye Utama"** (hanya 1 kampanye berstatus Terbit yang aktif di hero Landing Page).
   - **Editor CMS Form Terstruktur** untuk setiap kampanye:
     - Judul & subjudul Hero.
     - Cerita / deskripsi kampanye.
     - Target dana.
     - Warna aksen tema (menyesuaikan nuansa bencana, misal oranye/merah untuk kebakaran hutan, biru untuk banjir).
     - Upload **gambar Hero** dan **galeri dokumentasi** ke Supabase Storage.
     - Info QRIS / rekening kampanye.
   - **Siklus Kerja Draf -> Preview -> Publikasikan:**
     - Setiap perubahan disimpan sebagai **Draf** terlebih dahulu.
     - Tombol **Preview Landing Page** membuka route `/preview/[slug]` (konsep siap dipindah ke subdomain `preview.domain.com` saat pakai domain kustom) untuk mengecek tampilan sebelum tayang.
     - Tombol **Publikasikan** mendorong versi Draf ke halaman publik utama.

3. **Transaksi Donasi:**
   - Tabel seluruh donasi masuk (kode transaksi, nama/anonim, kampanye, nominal, waktu, status).
   - Pencarian berdasarkan kode transaksi/nama dan filter berdasarkan kampanye atau status.
   - Kemampuan Admin mengubah status transaksi secara manual.
   - Tombol **Ekspor CSV** untuk mengunduh laporan transaksi.

4. **Penyaluran Dana:**
   - Form catat pengeluaran/distribusi dana per kampanye (nominal, tujuan penggunaan, tanggal, dan upload foto bukti ke Supabase Storage).
   - Otomatis mengurangi **Saldo Belum Disalurkan** di Overview Admin dan langsung tampil di bagian transparansi publik.

5. **Pengaturan & Reset Demo:**
   - Mengelola info QRIS / rekening default platform.
   - Tombol **"Reset Data ke Awal"** untuk mengembalikan data contoh (seed) saat demonstrasi atau pengujian oleh juri.

## 6. Model Data Konseptual (Supabase)
- `campaigns`: `id`, `slug`, `status` (`draft` | `published` | `archived`), `is_featured`, `title`, `subtitle`, `story`, `accent_color`, `target_amount`, `hero_image_url`, `gallery_urls` (array), `draft_payload` (JSON untuk perubahan belum terbit), `created_at`, `updated_at`.
- `donations`: `id`, `transaction_code`, `campaign_id`, `donor_name`, `is_anonymous`, `amount`, `status` (`pending` | `confirmed` | `cancelled`), `created_at`.
- `disbursements`: `id`, `campaign_id`, `title`, `description`, `amount`, `proof_image_url`, `disbursed_at`, `created_at`.
- `site_settings`: `id`, `qris_image_url`, `bank_account_info`, `updated_at`.

## 7. Batasan & Cakupan Tahap Lomba
- **Pembayaran QRIS masih simulasi:** Belum terhubung ke payment gateway produksi (Midtrans/Xendit) dan belum ada verifikasi mutasi bank otomatis.
- **Preview Domain:** Saat hosting di `*.vercel.app`, fitur Preview menggunakan route `/preview/[slug]`. Dukungan subdomain kustom (`preview.domain.com`) disiapkan sebagai roadmap pasca-lomba.
- **Keamanan Produksi:** Autentikasi Admin menggunakan Supabase Auth dengan mode Login Demo untuk kemudahan penjurian.

## 8. Roadmap Pasca-Lomba
1. Integrasi payment gateway resmi (QRIS dinamis + webhook otomatis).
2. Subdomain kustom `preview.domain.com` untuk staging CMS.
3. Multi-role Admin (Super Admin, Editor Konten, Bendahara).
4. Notifikasi otomatis (Email/WhatsApp) dan kuitansi PDF untuk donatur.

## 9. Checklist Poin Wajib Proposal (Guidebook ITC 9.0)
- **a–e:** Judul, latar belakang, tujuan/solusi, alasan tech stack, analisis masalah & target pengguna.
- **f:** Validasi minimal 3 calon pengguna (2 calon donatur + 1 pengelola/panitia kegiatan sosial).
- **g:** Keunikan (CMS fleksibel tema bencana + alur Draf/Preview/Publikasikan + transparansi penyaluran real-time).
- **h:** Batasan aplikasi (pembayaran QRIS simulasi, route preview di Vercel).
- **i:** Screenshot UI landing page, form + QRIS, halaman Preview, dan Admin Panel.
- **j:** Rencana pengembangan & keberlanjutan.
- **k:** Deklarasi penggunaan AI.
