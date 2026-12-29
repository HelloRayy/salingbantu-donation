import { HeartHandshake, PackageCheck, ShieldPlus, Wind } from 'lucide-solid'
import { BMAC_SECTIONS_HTML } from '../data/bmacSectionsHtml'
import '../styles/bmac-sections.css'
import { MedisIsometricMotion } from './MedisIsometricMotion'

export function BmacClonedSections() {
  return (
    <section
      id="bmac-cloned-sections"
      class="relative z-20 w-full bg-[#faf9f7]"
    >
      {/* Smooth vertical color bridge from Globe (#ffffff) to BMAC (#faf9f7) */}
      <div
        aria-hidden="true"
        class="h-20 sm:h-28 w-full pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, #ffffff 0%, #faf9f7 100%)',
        }}
      />

      {/* Card 1: Penyaluran Medis (Flat Isometric Motion + Floating Info Cards) */}
      <div class="px-5 sm:px-8">
        <div class="max-w-[1128px] mx-auto bg-white rounded-[24px] sm:rounded-[40px] pt-10 sm:pt-16 pb-12 sm:pb-16 px-5 sm:px-12 text-center border border-black/[0.04]">
          <p class="text-[12px] sm:text-[13px] font-bold tracking-[0.14em] uppercase text-[#e11d48]">
            PENYALURAN MEDIS
          </p>

          <h2 class="mt-3 mx-auto max-w-[18ch] font-bold text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.06] tracking-[-0.03em] text-[#222222] text-balance">
            Setiap donasi kami salurkan jadi alat medis.
          </h2>

          <p class="mt-4 mx-auto max-w-[56ch] text-[15px] sm:text-[18px] leading-[1.58] text-[#5c5c5c]">
            Tim lapangan kami membelanjakan dana terkumpul menjadi masker N95, tabung oksigen portabel, dan obat ISPA di Titik Operasi Kalimantan.
          </p>

          {/* Isometric Motion Stage + 4 Floating Item Cards */}
          <div class="relative max-w-[820px] mx-auto mt-10 sm:mt-12">
            <MedisIsometricMotion />

            {/* Left Top Floating Info */}
            <div class="mt-4 md:mt-0 md:absolute md:left-0 md:top-10 md:max-w-[235px] bg-white border border-black/[0.06] rounded-[16px] px-4 py-3 text-left flex items-center gap-3 shadow-[0_12px_32px_-8px_rgba(17,17,17,0.10),0_2px_6px_rgba(17,17,17,0.04)]">
              <span class="w-9 h-9 rounded-full bg-[#ffe4e8] text-[#e11d48] grid place-items-center shrink-0">
                <ShieldPlus class="w-4 h-4" />
              </span>
              <div>
                <div class="text-[12.5px] font-bold text-[#111111] leading-snug">
                  Masker Medis N95
                </div>
                <div class="text-[11px] text-[#5c5c5c] leading-snug">
                  Melindungi warga dari partikel asap PM2.5
                </div>
              </div>
            </div>

            {/* Left Bottom Floating Info */}
            <div class="mt-3 md:mt-0 md:absolute md:left-6 md:bottom-8 md:max-w-[245px] bg-white border border-black/[0.06] rounded-[16px] px-4 py-3 text-left flex items-center gap-3 shadow-[0_12px_32px_-8px_rgba(17,17,17,0.10),0_2px_6px_rgba(17,17,17,0.04)]">
              <span class="w-9 h-9 rounded-full bg-[#dcfce7] text-[#045d36] grid place-items-center shrink-0">
                <PackageCheck class="w-4 h-4" />
              </span>
              <div>
                <div class="text-[12.5px] font-bold text-[#111111] leading-snug">
                  Obat ISPA &amp; Inhaler
                </div>
                <div class="text-[11px] text-[#5c5c5c] leading-snug">
                  Disalurkan tim langsung ke pos kesehatan
                </div>
              </div>
            </div>

            {/* Right Top Floating Info */}
            <div class="mt-3 md:mt-0 md:absolute md:right-2 md:top-8 md:max-w-[235px] bg-white border border-black/[0.06] rounded-[16px] px-4 py-3 text-left flex items-center gap-3 shadow-[0_12px_32px_-8px_rgba(17,17,17,0.10),0_2px_6px_rgba(17,17,17,0.04)]">
              <span class="w-9 h-9 rounded-full bg-[#ffe4e8] text-[#e11d48] grid place-items-center shrink-0">
                <Wind class="w-4 h-4" />
              </span>
              <div>
                <div class="text-[12.5px] font-bold text-[#111111] leading-snug">
                  Tabung Oksigen Portabel
                </div>
                <div class="text-[11px] text-[#5c5c5c] leading-snug">
                  Siaga bagi balita, lansia &amp; regu pemadam
                </div>
              </div>
            </div>

            {/* Right Bottom Floating Info */}
            <div class="mt-3 md:mt-0 md:absolute md:right-0 md:bottom-6 md:max-w-[255px] bg-white border border-black/[0.06] rounded-[16px] px-4 py-3 text-left flex items-start gap-3 shadow-[0_12px_32px_-8px_rgba(17,17,17,0.10),0_2px_6px_rgba(17,17,17,0.04)]">
              <span class="w-9 h-9 rounded-full bg-[#fef3c7] text-[#d97706] grid place-items-center shrink-0">
                <HeartHandshake class="w-4 h-4" />
              </span>
              <div>
                <div class="text-[12.5px] font-bold text-[#111111] leading-snug">
                  0% Potongan Admin
                </div>
                <div class="text-[11px] text-[#5c5c5c] leading-snug">
                  Setiap pembelanjaan tercatat terbuka di Kabar Lapangan
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Card 2..end: BMAC 1:1 Cloned Sections */}
      <div class="bmac-clone-root w-full" innerHTML={BMAC_SECTIONS_HTML} />
    </section>
  )
}
