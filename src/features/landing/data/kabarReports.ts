export interface ProcurementItem {
  label: string
  amount: string
}

export interface KabarComment {
  initials: string
  name: string
  date: string
  message: string
  likes: number
}

export interface KabarReport {
  slug: string
  region: string
  time: string
  category: string
  title: string
  summary: string
  takeaways: readonly string[]
  image: string
  alt: string
  narrative: readonly string[]
  procurementIntro: string
  procurementItems: readonly ProcurementItem[]
  commentsCount: number
  comments: readonly KabarComment[]
}

export const KABAR_REPORTS: readonly KabarReport[] = [
  {
    slug: 'palangka-raya',
    region: 'Palangka Raya',
    time: '30 Desember 2026',
    category: 'Medis & Oksigen',
    title: '480 paket masker N95 disalurkan ke 3 puskesmas pembantu di zona asap Palangka Raya',
    summary:
      'Disalurkan langsung melalui 3 puskesmas pembantu untuk anak-anak, lansia, dan regu pemadam.',
    takeaways: [
      'Total realisasi dana tahap ini sebesar **Rp 44.000.000** *tanpa potongan biaya operasional*.',
      'Sebanyak **480 paket masker N95**, **18 tabung oksigen portabel**, dan **150 paket obat ISPA** diterima 3 puskesmas pembantu.',
      'Nota pengadaan dan serah terima diverifikasi langsung oleh **koordinator posko Palangka Raya**.',
    ],
    image: '/assets/kalimantan/paket-medis.webp',
    alt: 'Distribusi masker medis N95 di Palangka Raya',
    narrative: [
      'Seiring meningkatnya kepekatan kabut asap di sekitar Palangka Raya dalam sepekan terakhir, prioritas utama tim lapangan SalingBantu adalah melindungi pernapasan kelompok rentan—khususnya **balita, lansia, dan warga** yang tinggal dekat zona gambut.',
      'Pengiriman dilakukan bertahap sejak pagi hari agar puskesmas pembantu memiliki cadangan alat pelindung napas sebelum *indeks kualitas udara* memuncak pada sore hingga malam hari.',
    ],
    procurementIntro:
      'Dana yang terkumpul dari donatur langsung dibelanjakan ke **distributor alat kesehatan lokal** di Palangka Raya untuk memangkas waktu tunggu pengiriman. Seluruh unit telah diserahterimakan kepada petugas posko dalam kondisi *tersegel*.',
    procurementItems: [
      { label: '480 paket Masker Medis N95 (3 Puskesmas)', amount: 'Rp 18.000.000' },
      { label: '18 unit Tabung Oksigen Portabel 1m³', amount: 'Rp 19.800.000' },
      { label: '150 paket Obat ISPA & Tetes Mata', amount: 'Rp 6.200.000' },
    ],
    commentsCount: 12,
    comments: [
      {
        initials: 'RP',
        name: 'Raka Pratama',
        date: '30 Des',
        message:
          'Alhamdulillah sudah sampai di 3 puskesmas. Semoga tenaga medis dan relawan di Palangka Raya selalu diberi kesehatan.',
        likes: 47,
      },
      {
        initials: 'NL',
        name: 'Nadia Larasati',
        date: '29 Des',
        message:
          'Sangat transparan melihat rincian harga dan jumlah unitnya langsung seperti ini. Terima kasih tim SalingBantu.',
        likes: 23,
      },
    ],
  },
  {
    slug: 'kubu-raya',
    region: 'Kubu Raya',
    time: '29 Desember 2026',
    category: 'Pompa Gambut',
    title: '2 unit pompa pembasahan gambut aktif beroperasi menyekat api di 4 hektare lahan',
    summary:
      'Berhasil menyekat perambatan api ke arah permukiman berkat dukungan operasional bahan bakar.',
    takeaways: [
      'Total realisasi dana pengadaan dan operasional pompa sebesar **Rp 38.500.000** *tanpa potongan biaya*.',
      'Dua unit **pompa tekanan tinggi** dan **18 gulung selang 120 meter** beroperasi penuh di kanal sekat bakar Kubu Raya.',
      'Pembasahan intensif berhasil menahan perambatan api agar tidak mendekati permukiman warga.',
    ],
    image: '/assets/kalimantan/paket-pompa.webp',
    alt: 'Penanganan kabut asap dan lahan gambut di Kubu Raya',
    narrative: [
      'Kebakaran lahan gambut di Kubu Raya menjalar *di bawah permukaan tanah* sehingga membutuhkan pasokan air bertekanan tinggi secara terus-menerus untuk membasahi lapisan gambut kering.',
      'Tim relawan memasang dua titik pompa di tepi kanal terdekat dan membangun **sekat basah sepanjang 4 hektare** batas lahan yang berbatasan langsung dengan area kebun dan rumah warga.',
    ],
    procurementIntro:
      'Seluruh perlengkapan pompa didatangkan dari Pontianak agar dapat langsung dirakit di lokasi pada *hari yang sama*, lengkap dengan cadangan bahan bakar untuk operasional **10 hari pertama**.',
    procurementItems: [
      { label: '2 unit Pompa Air Tekanan Tinggi', amount: 'Rp 21.000.000' },
      { label: '18 gulung Selang Kanvas & Nozel', amount: 'Rp 11.500.000' },
      { label: 'Cadangan Bahan Bakar & Oli Lapangan', amount: 'Rp 6.000.000' },
    ],
    commentsCount: 8,
    comments: [
      {
        initials: 'BK',
        name: 'Budi Kusuma',
        date: '29 Des',
        message:
          'Penyekatan gambut ini krusial banget sebelum api melebar. Sehat selalu untuk regu pemadam di Kubu Raya.',
        likes: 31,
      },
      {
        initials: 'HA',
        name: 'Hamba Allah',
        date: '29 Des',
        message:
          'Terima kasih laporan lapangannya jelas dan cepat. Semoga segera turun hujan lebat di Kalimantan Barat.',
        likes: 19,
      },
    ],
  },
  {
    slug: 'tanjung-puting',
    region: 'Tanjung Puting',
    time: '27 Desember 2026',
    category: 'Bibit & Satwa',
    title: '1.000 bibit pohon endemik dan pakan darurat satwa tiba di titik operasi Tanjung Puting',
    summary:
      'Logistik penanaman ulang dan pakan darurat satwa telah diamankan di titik operasi utama.',
    takeaways: [
      'Realisasi dana pemulihan ekosistem tahap awal mencapai **Rp 24.000.000** dari donasi publik.',
      'Sebanyak **1.000 bibit pohon endemik rawa gambut** dan pasokan pakan darurat satwa telah tiba di posko rehabilitasi.',
      'Penanaman dimulai di *zona penyangga* yang kondisi tanahnya sudah mendingin dan aman dari bara.',
    ],
    image: '/assets/kalimantan/paket-bibit.webp',
    alt: 'Bibit pohon endemik untuk pemulihan ekosistem di Tanjung Puting',
    narrative: [
      'Selain penanganan darurat asap bagi warga, kebakaran di sekitar kawasan penyangga Tanjung Puting juga memutus sumber **pakan alami satwa liar** yang bergantung pada hutan rawa gambut.',
      'Tim konservasi lokal menyiapkan **1.000 bibit pohon asli Kalimantan**—termasuk *jelutung rawa* dan *ramin*—yang tahan kondisi basah, sekaligus mendistribusikan pakan darurat di titik pantau.',
    ],
    procurementIntro:
      'Pengadaan bibit bekerja sama langsung dengan **kelompok tani pembibitan setempat** agar tanaman sesuai dengan karakter tanah gambut dan turut menggerakkan ekonomi warga sekitar.',
    procurementItems: [
      { label: '1.000 bibit Pohon Endemik Rawa Gambut', amount: 'Rp 12.500.000' },
      { label: 'Paket Pakan Darurat & Vitamin Satwa', amount: 'Rp 7.500.000' },
      { label: 'Media Tanam & Peralatan Rehabilitasi', amount: 'Rp 4.000.000' },
    ],
    commentsCount: 15,
    comments: [
      {
        initials: 'SR',
        name: 'Siti Rahma',
        date: '28 Des',
        message:
          'Senang sekali melihat ada alokasi khusus untuk pemulihan hutan dan satwa endemik Kalimantan.',
        likes: 54,
      },
      {
        initials: 'DA',
        name: 'Dimas Arya',
        date: '27 Des',
        message:
          'Semoga seribu bibit ini tumbuh subur dan mengembalikan rumah alami bagi satwa di Tanjung Puting.',
        likes: 28,
      },
    ],
  },
  {
    slug: 'sampit',
    region: 'Sampit',
    time: '25 Desember 2026',
    category: 'Logistik & Relawan',
    title: '32 tabung oksigen portabel dan perlengkapan regu pemadam disiagakan di Sampit',
    summary:
      'Fasilitas pertolongan napas darurat dan perlengkapan lapangan disiagakan 24 jam bagi warga dan relawan.',
    takeaways: [
      'Total penyaluran untuk posko kesehatan dan regu pemadam Sampit sebesar **Rp 29.400.000**.',
      'Sebanyak **32 tabung oksigen portabel** beserta unit *nebulizer* aktif melayani warga dengan keluhan sesak napas.',
      'Regu relawan pemadam juga menerima kacamata pelindung asap, sepatu tahan panas, dan logistik air bersih.',
    ],
    image: '/assets/kalimantan/paket-relawan.webp',
    alt: 'Relawan lapangan menghadapi kebakaran hutan di Sampit',
    narrative: [
      'Angin kencang di pinggiran Sampit membuat kepulan asap sering berubah arah *secara tiba-tiba*, baik di permukiman maupun di garis depan pemadaman yang dijaga relawan.',
      'Dengan hadirnya **32 tabung oksigen portabel** dan unit *nebulizer* di **posko siaga 24 jam**, warga lansia dan anak-anak dapat memperoleh pertolongan pernapasan pertama tanpa harus menempuh jarak jauh.',
    ],
    procurementIntro:
      'Pengadaan mencakup **peralatan medis darurat** untuk posko warga sekaligus perlengkapan keselamatan kerja bagi relawan yang bertugas menyisir titik api.',
    procurementItems: [
      { label: '32 unit Tabung Oksigen & Regulator', amount: 'Rp 16.000.000' },
      { label: '6 unit Nebulizer & Masker Uap Anak', amount: 'Rp 6.900.000' },
      { label: 'Perlengkapan Safety & Air Minum Regu', amount: 'Rp 6.500.000' },
    ],
    commentsCount: 6,
    comments: [
      {
        initials: 'AL',
        name: 'Ayu Lestari',
        date: '26 Des',
        message:
          'Keselamatan relawan di garis depan memang harus jadi prioritas. Terima kasih sudah menyediakan perlengkapan tahan panas.',
        likes: 22,
      },
      {
        initials: 'FN',
        name: 'Fajar Nugroho',
        date: '25 Des',
        message:
          'Sangat membantu warga Sampit yang butuh oksigen cepat saat malam hari.',
        likes: 14,
      },
    ],
  },
  {
    slug: 'ketapang',
    region: 'Ketapang',
    time: '23 Desember 2026',
    category: 'Regu Lapangan',
    title: '40 set alat pelindung diri dan selang tekanan tinggi dikirim ke regu pemadam Ketapang',
    summary:
      'Perlengkapan tahan panas dan sepatu lapangan membantu regu menjangkau titik api gambut dalam.',
    takeaways: [
      'Dana sebesar **Rp 31.000.000** disalurkan untuk melengkapi **40 personel regu pemadam sukarela** di Ketapang.',
      'Setiap personel menerima helm pelindung, kacamata anti-asap, sarung tangan tahan panas, dan sepatu bot lapangan.',
      'Tambahan selang bertekanan tinggi memperluas jangkauan semprotan hingga **250 meter** ke dalam area gambut.',
    ],
    image: '/assets/powa/gallery-4.jpg',
    alt: 'Regu pemadam dengan perlengkapan pelindung di Ketapang',
    narrative: [
      'Banyak titik api di Ketapang berada di *lahan gambut dalam* yang sulit diakses kendaraan, sehingga relawan harus berjalan kaki sambil membawa gulungan selang dan pompa portabel.',
      'Kelengkapan **alat pelindung diri** yang memadai memastikan para relawan dapat bekerja lebih lama di area panas *tanpa risiko cedera* atau iritasi mata akibat asap pekat.',
    ],
    procurementIntro:
      'Pengadaan dilakukan berdasarkan **daftar kebutuhan langsung** dari koordinator lapangan Ketapang agar ukuran dan spesifikasi perlengkapan sesuai dengan medan gambut setempat.',
    procurementItems: [
      { label: '40 set APD Tahan Panas & Sepatu Bot', amount: 'Rp 19.200.000' },
      { label: '10 gulung Selang Tekanan Tinggi 25m', amount: 'Rp 8.300.000' },
      { label: 'Kacamata Anti-Asap & Senter Kepala', amount: 'Rp 3.500.000' },
    ],
    commentsCount: 5,
    comments: [
      {
        initials: 'MR',
        name: 'Muhammad Rizky',
        date: '24 Des',
        message:
          'Salute untuk para relawan pemadam di Ketapang. Semoga selalu dilindungi saat bertugas di medan berat.',
        likes: 17,
      },
      {
        initials: 'TP',
        name: 'Tania Putri',
        date: '23 Des',
        message:
          'Laporan pengadaannya rapi dan langsung tepat sasaran.',
        likes: 11,
      },
    ],
  },
  {
    slug: 'banjarbaru',
    region: 'Banjarbaru',
    time: '21 Desember 2026',
    category: 'Kesehatan Warga',
    title: 'Posko kesehatan anak dan distribusi susu serta vitamin rampung di Banjarbaru',
    summary:
      'Dukungan nutrisi dan pemeriksaan paru berkala menjangkau 320 keluarga di sekitar lahan terbakar.',
    takeaways: [
      'Total realisasi program kesehatan keluarga dan anak di Banjarbaru mencapai **Rp 21.600.000**.',
      'Sebanyak **320 keluarga** menerima paket vitamin, susu anak, dan *pemeriksaan pernapasan gratis* di posko warga.',
      'Tim medis sukarela juga memberikan edukasi penanganan awal sesak napas akibat paparan partikel asap.',
    ],
    image: '/assets/powa/gallery-5.jpg',
    alt: 'Paket obat dan perlengkapan kesehatan di Banjarbaru',
    narrative: [
      'Anak-anak usia sekolah dasar dan balita di sekitar Banjarbaru mengalami *paparan asap harian* yang menurunkan daya tahan tubuh mereka.',
      'Bersama **dokter dan bidan relawan setempat**, SalingBantu membuka layanan pemeriksaan paru berkala sekaligus membagikan paket nutrisi dan vitamin harian untuk menjaga **imunitas anak**.',
    ],
    procurementIntro:
      'Seluruh paket vitamin dan kebutuhan nutrisi anak dibeli melalui **apotek resmi setempat** dengan pengawasan tenaga kesehatan posko.',
    procurementItems: [
      { label: '320 paket Vitamin Anak & Multivitamin', amount: 'Rp 11.200.000' },
      { label: '320 paket Susu Nutrisi & Biskuit Sehat', amount: 'Rp 7.400.000' },
      { label: 'Operasional Pemeriksaan Medis Keliling', amount: 'Rp 3.000.000' },
    ],
    commentsCount: 9,
    comments: [
      {
        initials: 'DW',
        name: 'Dewi Wulandari',
        date: '22 Des',
        message:
          'Alhamdulillah anak-anak di sekitar lokasi tetap diperhatikan asupan vitamin dan kesehatannya.',
        likes: 26,
      },
      {
        initials: 'AR',
        name: 'Andi Rahman',
        date: '21 Des',
        message:
          'Terima kasih dokter dan relawan Banjarbaru yang sudah turun keliling ke rumah warga.',
        likes: 15,
      },
    ],
  },
]

export function getKabarBySlug(slug: string): KabarReport {
  return KABAR_REPORTS.find((item) => item.slug === slug) ?? KABAR_REPORTS[0]
}

export function getRelatedKabar(currentSlug: string): readonly KabarReport[] {
  return KABAR_REPORTS.filter((item) => item.slug !== currentSlug).slice(0, 3)
}
