import { For, createEffect, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export interface HeroSectionProps {
  ready?: boolean
  onCtaClick?: () => void
}

const TITLE_WORDS = ['CREATE', '+', 'DONATE']
const SUBTITLE_WORDS = ['to', 'fight', 'the', 'abuse', 'against', 'women']
const DESCRIPTION_WORDS =
  "A safe future for women won't happen by itself. We have to design it. Create and donate to our logo by contributing your own unique female symbol. Let's protect women by design, one symbol at a time. POWA supports women experiencing gender-based violence, providing them with essential services, legal support and safe shelter.".split(
    ' ',
  )

export function HeroSection(props: HeroSectionProps) {
  let sectionRef: HTMLElement | undefined
  let bgRef: HTMLImageElement | undefined
  let contentRef: HTMLDivElement | undefined
  let scrimRef: HTMLDivElement | undefined
  let hasAnimated = false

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
    }, sectionRef)

    onCleanup(() => ctx.revert())
  })

  createEffect(() => {
    if (!props.ready || hasAnimated || !contentRef) return
    hasAnimated = true

    if (scrimRef) {
      gsap.to(scrimRef, { opacity: 1, duration: 1.4, ease: 'power2.out' })
    }

    const words = contentRef.querySelectorAll('.powa-word')
    gsap.fromTo(
      words,
      { y: '101%' },
      {
        y: '0%',
        duration: 0.6,
        stagger: 0.018,
        ease: 'power3.out',
      },
    )

    const cta = contentRef.querySelector('.powa-cta')
    if (cta) {
      gsap.fromTo(
        cta,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.6, delay: 0.35, ease: 'power2.out' },
      )
    }
  })

  return (
    <section
      ref={sectionRef}
      class="relative min-h-[100svh] w-full overflow-hidden bg-black text-white flex flex-col justify-center items-center"
    >
      {/* Background image matching Land_bgImage */}
      <img
        ref={bgRef}
        src="/assets/powa/hero.jpeg"
        alt="decorative image"
        class="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
      />

      {/* Exact POWA dual scrim: 40% dark overlay + bottom 63% gradient */}
      <div
        ref={scrimRef}
        aria-hidden="true"
        class="absolute inset-0 pointer-events-none select-none opacity-0"
      >
        <div class="absolute inset-0 bg-black/40" />
        <div
          class="absolute bottom-0 left-0 right-0 h-[63%]"
          style={{
            background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.5))',
          }}
        />
      </div>

      {/* Exact centered content matching Land_content */}
      <div
        ref={contentRef}
        class="relative z-10 top-[2.5625rem] flex flex-col justify-center items-center px-6 text-center gap-3 sm:gap-4"
      >
        {/* Title: CREATE + DONATE */}
        <h1 class="text-[clamp(2.8rem,7.2vw,6.2rem)] font-black uppercase leading-[0.9] tracking-[-0.03em] text-white text-center max-w-[90vw]">
          <For each={TITLE_WORDS}>
            {(word, i) => (
              <>
                <span class="inline-block overflow-hidden align-top">
                  <span
                    class="powa-word inline-block will-change-transform"
                    style={{ transform: 'translate(0, 101%)' }}
                  >
                    {word}
                  </span>
                </span>
                {i() < TITLE_WORDS.length - 1 ? ' ' : ''}
              </>
            )}
          </For>
        </h1>

        {/* Subtitle: exact POWA italic 800 style */}
        <span class="font-extrabold italic uppercase text-center text-white text-[max(2rem,22.4px)] md:text-[max(4.1875rem,46.9px)] leading-[0.8] tracking-[-0.02em] max-w-[20ch]">
          <For each={SUBTITLE_WORDS}>
            {(word, i) => (
              <>
                <span class="inline-block overflow-hidden align-top">
                  <span
                    class="powa-word inline-block will-change-transform"
                    style={{ transform: 'translate(0, 101%)' }}
                  >
                    {word}
                  </span>
                </span>
                {i() < SUBTITLE_WORDS.length - 1 ? ' ' : ''}
              </>
            )}
          </For>
        </span>

        {/* Description: exact max-width: max(35rem, 392px) */}
        <p class="mt-3 sm:mt-4 max-w-[max(24.375rem,273px)] md:max-w-[max(35rem,392px)] text-[14px] sm:text-[16px] leading-[1.28] text-white text-center">
          <For each={DESCRIPTION_WORDS}>
            {(word, i) => (
              <>
                <span class="inline-block overflow-hidden align-top">
                  <span
                    class="powa-word inline-block will-change-transform"
                    style={{ transform: 'translate(0, 101%)' }}
                  >
                    {word}
                  </span>
                </span>
                {i() < DESCRIPTION_WORDS.length - 1 ? ' ' : ''}
              </>
            )}
          </For>
        </p>

        {/* Bottom CTA matching POWA */}
        <button
          type="button"
          onClick={() => props.onCtaClick?.()}
          class="powa-cta mt-6 sm:mt-8 px-8 py-4 rounded-full bg-[#a133ff] hover:bg-[#b35efd] text-white text-xs sm:text-sm font-bold uppercase tracking-[0.08em] transition-colors duration-200 cursor-pointer opacity-0"
        >
          DONATE AND CREATE
        </button>
      </div>

      {/* Bottom tagline */}
      <p class="relative z-10 mt-auto pb-6 text-[11px] sm:text-xs uppercase tracking-[0.14em] text-white/80 text-center">
        together we can make a difference
      </p>
    </section>
  )
}
