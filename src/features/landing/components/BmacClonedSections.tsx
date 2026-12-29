import { BMAC_SECTIONS_HTML } from '../data/bmacSectionsHtml'
import '../styles/bmac-sections.css'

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

      <div class="bmac-clone-root w-full" innerHTML={BMAC_SECTIONS_HTML} />
    </section>
  )
}
