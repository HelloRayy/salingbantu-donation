export function EditorialFeatureCards() {
  return (
    <div class="px-2 py-6 sm:px-6 sm:py-10 flex flex-col gap-10 sm:gap-12 text-[#111111]">
      {/* Type A: Horizontal Split (Media Left, Copy Right) */}
      <div id="sec-medis" class="grid grid-cols-1 md:grid-cols-[1.05fr_1fr] gap-8 md:gap-12 items-center">
        <div class="relative min-h-[16.5rem] aspect-[4/3] rounded-[1.25rem] overflow-hidden bg-[#f6f4f2]">
          <img
            src="/assets/kalimantan/paket-medis.jpg"
            alt="Paket masker medis N95, oksigen portabel, dan obat ISPA di Kalimantan"
            loading="lazy"
            class="w-full h-full object-cover block"
          />
        </div>

        <div>
          <h3 class="m-0 text-[1.625rem] sm:text-[2rem] font-bold leading-[1.1] tracking-[-0.03em] text-[#111111] text-balance">
            Masker N95, oksigen, dan obat ISPA untuk warga
          </h3>
          <p class="mt-3.5 mb-0 text-[0.9375rem] sm:text-[1rem] leading-[1.6] text-[#4a4d4c] max-w-[42ch]">
            Dana donatur dibelanjakan langsung menjadi alat pelindung napas dan tabung oksigen portabel bagi warga serta relawan di zona asap pekat.
          </p>
        </div>
      </div>

      <div class="h-px bg-[rgba(17,17,17,0.06)] w-full" />

      {/* Type B: Horizontal Split Reversed (Copy Left + Badge, Media Right) */}
      <div id="sec-transparansi" class="grid grid-cols-1 md:grid-cols-[1fr_1.05fr] gap-8 md:gap-12 items-center">
        <div>
          <span class="inline-flex items-center gap-1.5 mb-3 px-2.5 py-1 rounded-[0.375rem] bg-[#ccf85e] text-[#111111] text-[0.75rem] font-semibold">
            Langsung Jadi Alat
          </span>
          <h3 class="m-0 text-[1.625rem] sm:text-[2rem] font-bold leading-[1.1] tracking-[-0.03em] text-[#111111] text-balance">
            Peralatan pompa sekat bakar lahan gambut
          </h3>
          <p class="mt-3.5 mb-0 text-[0.9375rem] sm:text-[1rem] leading-[1.6] text-[#4a4d4c] max-w-[42ch]">
            Sebagian dana dialokasikan untuk selang tekanan tinggi dan pompa air portabel guna memutus sebaran api di titik rawan gambut.
          </p>
        </div>

        <div class="relative min-h-[16.5rem] aspect-[4/3] rounded-[1.25rem] overflow-hidden bg-[#f6f4f2]">
          <img
            src="/assets/kalimantan/paket-pompa.jpg"
            alt="Operasional pompa air sekat bakar lahan gambut di Kalimantan"
            loading="lazy"
            class="w-full h-full object-cover block"
          />
        </div>
      </div>

      <div class="h-px bg-[rgba(17,17,17,0.06)] w-full" />

      {/* Type C & D: Clean 2-Up Bottom Grid */}
      <div id="sec-dampak" class="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-stretch">
        {/* Type C */}
        <div class="flex flex-col">
          <div class="relative min-h-[16.5rem] aspect-[4/3] rounded-[1.25rem] overflow-hidden bg-[#f6f4f2]">
            <img
              src="/assets/kalimantan/paket-bibit.jpg"
              alt="Bibit pohon endemik untuk pemulihan hutan Kalimantan"
              loading="lazy"
              class="w-full h-full object-cover block"
            />
          </div>

          <h3 class="mt-5 mb-0 text-[1.5rem] sm:text-[1.625rem] font-bold leading-[1.12] tracking-[-0.03em] text-[#111111] text-balance">
            Bibit pohon endemik &amp; evakuasi satwa
          </h3>
          <p class="mt-2.5 mb-0 text-[0.9375rem] leading-[1.6] text-[#4a4d4c] max-w-[42ch]">
            Setelah api padam, dana terus bekerja untuk penanaman ulang lahan terbakar dan penyelamatan satwa terdampak.
          </p>
        </div>

        {/* Type D */}
        <div class="flex flex-col">
          <div class="relative min-h-[16.5rem] aspect-[4/3] rounded-[1.25rem] overflow-hidden bg-[#f6f4f2]">
            <img
              src="/assets/kalimantan/paket-relawan.jpg"
              alt="Logistik dan perlengkapan regu lapangan di titik operasi Kalimantan"
              loading="lazy"
              class="w-full h-full object-cover block"
            />
          </div>

          <h3 class="mt-5 mb-0 text-[1.5rem] sm:text-[1.625rem] font-bold leading-[1.12] tracking-[-0.03em] text-[#111111] text-balance">
            Setiap nominal punya wujud barang yang jelas
          </h3>
          <p class="mt-2.5 mb-0 text-[0.9375rem] leading-[1.6] text-[#4a4d4c] max-w-[42ch]">
            Semua pembelanjaan dicatat beserta foto bukti lapangan sehingga sisa dana yang belum dibelanjakan selalu terpantau.
          </p>
        </div>
      </div>
    </div>
  )
}
