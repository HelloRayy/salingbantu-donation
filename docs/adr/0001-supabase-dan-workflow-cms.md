# ADR 0001: Penggunaan Supabase dan Alur Draf-Preview-Publikasikan di CMS

## Status
Diterima

## Konteks
Pada kategori Siswa (SMA/SMK) di IT Competition 9.0, backend dan database tidak diwajibkan. Namun, platform membutuhkan penyimpanan gambar dinamis (hero, galeri kampanye, bukti penyaluran dana) yang diunggah langsung dari CMS Admin serta sinkronisasi data transaksi donasi dan penyaluran secara persisten.

Selain itu, Admin membutuhkan cara untuk mengubah tema dan konten kampanye secara fleksibel tanpa langsung merusak tampilan Landing Page publik yang sedang tayang.

## Keputusan
1. **Backend & Storage menggunakan Supabase:** Database (PostgreSQL), autentikasi Admin (Auth), dan penyimpanan gambar (Storage) menggunakan Supabase daripada menyimpan gambar Base64 di `localStorage`.
2. **Alur CMS Draf -> Preview -> Publikasikan:** Setiap suntingan CMS disimpan pada kolom draf (`draft_payload`) dan dapat dilihat melalui route `/preview/[slug]` (sebagai pengganti sementara `preview.domain.com` selama menggunakan domain `*.vercel.app`) sebelum tombol **Publikasikan** memperbarui tampilan publik utama.

## Konsekuensi
- **Positif:** Upload gambar tidak membebani memori browser, data transaksi & ekspor CSV persisten antar perangkat, dan juri dapat mencoba langsung alur CMS profesional (termasuk Login Demo dan tombol Reset Data).
- **Risiko & Mitigasi:** Risiko ketergantungan pada koneksi Supabase saat demo. Perlu memastikan data awal (seed) selalu tersedia dan tombol **Reset Data ke Awal** berfungsi cepat.
