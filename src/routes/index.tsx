import { createFileRoute } from '@tanstack/solid-router'
import { createSignal } from 'solid-js'
import {
  HeroSection,
  LandingHeader,
  Preloader,
  useSmoothScroll,
} from '~/features/landing'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  useSmoothScroll()
  const [preloaderDone, setPreloaderDone] = createSignal(false)

  const handleDonateClick = () => {
    const nextSection = document.getElementById('kampanye-berikutnya')
    nextSection?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div class="min-h-screen bg-[var(--sb-bg)] text-[var(--sb-ink)]">
      <Preloader onComplete={() => setPreloaderDone(true)} />
      <LandingHeader onDonateClick={handleDonateClick} />

      <HeroSection
        ready={preloaderDone()}
        onCtaClick={handleDonateClick}
      />

      {/* Anchor sementara untuk Section 2 */}
      <section
        id="kampanye-berikutnya"
        class="min-h-[60vh] flex flex-col items-center justify-center px-6 py-24 text-center bg-[#f6f4f2] text-[#242424]"
      >
        <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--campaign-accent)]">
          Section 2 (Berikutnya)
        </p>
        <h2 class="mt-3 text-3xl sm:text-5xl font-black tracking-tight max-w-2xl">
          Siap lanjut ke Kanvas Simbol &amp; Form Donasi QRIS
        </h2>
        <p class="mt-4 max-w-xl text-sm sm:text-base text-[#404040]">
          Section 1 (Preloader + Header + Hero Parallax) sudah memakai token, font Figtree,
          dan kurva animasi GSAP/Lenis yang diekstrak dari powa.snp.agency.
        </p>
      </section>
    </div>
  )
}
