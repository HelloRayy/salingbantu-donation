import { BMAC_SECTIONS_HTML } from '../data/bmacSectionsHtml'
import '../styles/bmac-sections.css'
import { MedisIsometricMotion } from './MedisIsometricMotion'
import { LogistikIsometricMotion } from './LogistikIsometricMotion'

export function BmacClonedSections() {
  return (
    <section
      id="bmac-cloned-sections"
      class="relative z-20 w-full bg-[#faf9f7]"
    >
      {/* Smooth vertical color bridge from Globe (#ffffff) to BMAC (#faf9f7) */}
      <div
        aria-hidden="true"
        class="h-28 sm:h-36 w-full pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, #ffffff 0%, #fdfcfb 45%, #faf9f7 100%)',
        }}
      />

      {/* Card 1: Penyaluran Medis (Clean Seamless Isometric Motion) */}
      <div class="px-5 sm:px-8 mb-6 sm:mb-8 overflow-visible">
        <div class="max-w-[1128px] mx-auto bg-white rounded-[24px] sm:rounded-[40px] pt-10 sm:pt-16 pb-10 sm:pb-14 px-5 sm:px-12 text-center border border-black/[0.04] overflow-visible">
          <p class="text-[12px] sm:text-[13px] font-bold tracking-[0.14em] uppercase text-[#e11d48]">
            PENYALURAN MEDIS
          </p>

          <h2 class="mt-3 mx-auto max-w-[18ch] font-bold text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.06] tracking-[-0.03em] text-[#222222] text-balance">
            Setiap donasi kami salurkan jadi alat medis.
          </h2>

          <p class="mt-4 mx-auto max-w-[56ch] text-[15px] sm:text-[18px] leading-[1.58] text-[#5c5c5c]">
            Tim lapangan kami membelanjakan dana terkumpul menjadi tandu evakuasi, tabung oksigen portabel, dan paket P3K di Titik Operasi Kalimantan.
          </p>

          <div class="mt-6 sm:mt-8">
            <MedisIsometricMotion />
          </div>
        </div>
      </div>

      {/* Card 2: Logistik & Dapur Umum (Clean Seamless Isometric Motion) */}
      <div class="px-5 sm:px-8 mb-6 sm:mb-8 overflow-visible">
        <div class="max-w-[1128px] mx-auto bg-white rounded-[24px] sm:rounded-[40px] pt-10 sm:pt-16 pb-10 sm:pb-14 px-5 sm:px-12 text-center border border-black/[0.04] overflow-visible">
          <p class="text-[12px] sm:text-[13px] font-bold tracking-[0.14em] uppercase text-[#045d36]">
            LOGISTIK & DAPUR UMUM
          </p>

          <h2 class="mt-3 mx-auto max-w-[18ch] font-bold text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.06] tracking-[-0.03em] text-[#222222] text-balance">
            Sembako, air bersih, dan tenda langsung ke posko.
          </h2>

          <p class="mt-4 mx-auto max-w-[56ch] text-[15px] sm:text-[18px] leading-[1.58] text-[#5c5c5c]">
            Bantuan pangan siap saji, galon air minum layak konsumsi, dan tenda pengungsian didistribusikan ke warga terdampak di sekitar Titik Operasi.
          </p>

          <div class="mt-6 sm:mt-8">
            <LogistikIsometricMotion />
          </div>
        </div>
      </div>

      {/* Card 3..end: BMAC 1:1 Cloned Sections */}
      <div class="bmac-clone-root w-full" innerHTML={BMAC_SECTIONS_HTML} />
    </section>
  )
}
