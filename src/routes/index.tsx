import { createFileRoute } from '@tanstack/solid-router'
import { createSignal, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  CustomCursor,
  HeroSection,
  LandingHeader,
  Preloader,
  useSmoothScroll,
} from '~/features/landing'

gsap.registerPlugin(ScrollTrigger)

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  useSmoothScroll()
  const [preloaderDone, setPreloaderDone] = createSignal(false)
  let nextSectionRef: HTMLElement | undefined

  onMount(() => {
    if (!nextSectionRef) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        nextSectionRef!.querySelectorAll('[data-scroll-reveal]'),
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: nextSectionRef,
            start: 'top 80%',
            once: true,
          },
        },
      )
    }, nextSectionRef)

    onCleanup(() => ctx.revert())
  })

  const handleDonateClick = () => {
    const nextSection = document.getElementById('kampanye-berikutnya')
    nextSection?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div class="min-h-screen bg-[var(--sb-bg)] text-[var(--sb-ink)]">
      <CustomCursor />
      <Preloader onComplete={() => setPreloaderDone(true)} />
      <LandingHeader ready={preloaderDone()} onDonateClick={handleDonateClick} />

      <HeroSection
        ready={preloaderDone()}
        onCtaClick={handleDonateClick}
      />

      {/* Anchor sementara untuk Section 2 */}
      <section
        id="kampanye-berikutnya"
        ref={nextSectionRef}
        class="min-h-[60vh] flex flex-col items-center justify-center px-6 py-24 text-center bg-[#f6f4f2] text-[#242424]"
      >
        <p
          data-scroll-reveal
          class="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--campaign-accent)] opacity-0 will-change-transform"
        >
          Section 2 (Berikutnya)
        </p>
        <h2
          data-scroll-reveal
          class="mt-3 text-3xl sm:text-5xl font-black tracking-tight max-w-2xl opacity-0 will-change-transform"
        >
          Siap lanjut ke Kanvas Simbol &amp; Form Donasi QRIS
        </h2>
        <p
          data-scroll-reveal
          class="mt-4 max-w-xl text-sm sm:text-base text-[#404040] opacity-0 will-change-transform"
        >
          Section 1 (Preloader + Header + Hero Parallax) sudah memakai token, font Figtree,
          dan kurva animasi GSAP/Lenis yang diekstrak dari powa.snp.agency.
        </p>
      </section>
    </div>
  )
}
