import { onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDownRight } from 'lucide-solid'

gsap.registerPlugin(ScrollTrigger)

export interface HeroSectionProps {
  title?: string
  subtitle?: string
  description?: string
  imageUrl?: string
  ctaLabel?: string
  ready?: boolean
  onCtaClick?: () => void
}

export function HeroSection(props: HeroSectionProps) {
  let sectionRef: HTMLElement | undefined
  let bgRef: HTMLImageElement | undefined
  let contentRef: HTMLDivElement | undefined

  onMount(() => {
    const ctx = gsap.context(() => {
      if (bgRef && sectionRef) {
        gsap.fromTo(
          bgRef,
          { scale: 1.08, yPercent: 0 },
          {
            scale: 1,
            yPercent: 18,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
      }

      if (contentRef) {
        gsap.fromTo(
          contentRef.querySelectorAll('[data-hero-reveal]'),
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.09,
            ease: 'power3.out',
            delay: 0.15,
          },
        )
      }
    }, sectionRef)

    onCleanup(() => ctx.revert())
  })

  return (
    <section
      ref={sectionRef}
      class="relative min-h-[100svh] w-full overflow-hidden bg-[#141414] text-white flex flex-col justify-end"
    >
      {/* Background image with ScrollTrigger parallax */}
      <img
        ref={bgRef}
        src={props.imageUrl ?? '/assets/powa/hero.jpeg'}
        alt={props.title ?? 'Kampanye Utama SalingBantu'}
        class="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
      />

      {/* Editorial scrim overlay for crisp contrast */}
      <div
        aria-hidden="true"
        class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/25"
      />

      {/* Hero content matching POWA Section 1 (land) proportions */}
      <div
        ref={contentRef}
        class="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pt-32 pb-10 sm:pb-14 lg:pb-16"
      >
        <p
          data-hero-reveal
          class="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#e0bdff] will-change-transform"
        >
          {props.subtitle ?? 'untuk membantu sesama di saat darurat'}
        </p>

        <h1
          data-hero-reveal
          class="mt-3 sm:mt-4 text-[clamp(3.25rem,11vw,9.5rem)] font-black uppercase leading-[0.88] tracking-[-0.04em] will-change-transform"
        >
          {props.title ?? 'CREATE + DONATE'}
        </h1>

        <div class="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          <p
            data-hero-reveal
            class="lg:col-span-6 text-sm sm:text-base lg:text-lg leading-relaxed text-white/90 max-w-2xl will-change-transform"
          >
            {props.description ??
              'Masa depan yang aman tidak hadir dengan sendirinya — kita yang merancangnya bersama. Bubuhkan simbol dukungan Anda dan salurkan donasi uang secara transparan untuk kampanye kemanusiaan aktif.'}
          </p>

          <div
            data-hero-reveal
            class="lg:col-span-6 flex flex-col sm:flex-row lg:justify-end gap-3 will-change-transform"
          >
            <button
              type="button"
              onClick={() => props.onCtaClick?.()}
              class="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-[var(--campaign-accent)] text-white text-sm font-bold uppercase tracking-wider hover:brightness-110 transition-[filter] duration-200 cursor-pointer"
            >
              <span>{props.ctaLabel ?? 'DONASI & BUAT SIMBOL'}</span>
              <ArrowDownRight class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          data-hero-reveal
          class="mt-10 pt-5 border-t border-white/20 flex flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[0.18em] text-white/70"
        >
          <span>Bersama kita bisa membawa perubahan</span>
          <span>Scroll untuk melihat kampanye &amp; transparansi</span>
        </div>
      </div>
    </section>
  )
}
