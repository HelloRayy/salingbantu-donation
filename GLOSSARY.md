# Glosarium Domain — SalingBantu

Dokumen ini mendefinisikan istilah baku di dalam platform donasi berbasis kampanye dan CMS admin **SalingBantu**.

## Entitas Utama

**Kampanye (Campaign)**
Satu program penggalangan dana spesifik (contoh: Kebakaran Hutan, Banjir Rob, Gempa Bumi). Setiap kampanye memiliki informasi cerita, target dana, gambar, warna aksen tema, dan status siklus hidup.

**Kampanye Utama (Featured Campaign)**
Satu-satunya kampanye berstatus Terbit yang dipilih Admin untuk tampil penuh di bagian utama Landing Page publik.

**Donatur**
Pengunjung publik yang memberikan donasi uang pada sebuah kampanye tanpa wajib membuat akun. Donatur dapat memilih untuk tampil dengan nama asli atau sebagai Anonim.

**Transaksi Donasi**
Catatan satu kali pemberian donasi uang oleh Donatur kepada satu Kampanye, berisi nominal, nama/status anonim, kode transaksi unik, waktu, dan status pembayaran.

**Penyaluran Dana (Disbursement)**
Catatan penggunaan atau distribusi dana yang telah terkumpul pada suatu Kampanye (nominal, tujuan penggunaan, tanggal, dan bukti foto). Penyaluran otomatis mengurangi Saldo Belum Disalurkan.

**Saldo Belum Disalurkan**
Selisih antara total Transaksi Donasi berstatus Terkonfirmasi dengan total Penyaluran Dana pada suatu Kampanye atau secara keseluruhan.

**Admin**
Pengelola platform yang memiliki akses ke Admin Panel dan CMS untuk membuat, menyunting, mempratinjau, menerbitkan Kampanye, memantau statistik, mencatat Penyaluran Dana, dan mengekspor laporan.

## Status & Alur

**Draf (Draft)**
Kondisi perubahan atau Kampanye baru yang hanya terlihat oleh Admin dan dapat diperiksa melalui Pratinjau tanpa memengaruhi Landing Page publik.

**Pratinjau (Preview)**
Tampilan sementara Kampanye berstatus Draf agar Admin dapat memeriksa susunan visual, teks, gambar, dan tema warna sebelum diterbitkan ke publik.

**Terbit (Published)**
Status Kampanye yang sudah dapat dilihat dan menerima donasi dari publik.

**Arsip (Archived)**
Status Kampanye yang telah selesai atau ditutup. Masih dapat dilihat sebagai riwayat transparansi publik, namun tidak lagi menjadi Kampanye Utama atau menerima donasi baru.
