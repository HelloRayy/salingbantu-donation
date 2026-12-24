import { For, createEffect, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export interface HeroSectionProps {
  ready?: boolean
  onCtaClick?: () => void
}

const TITLE_WORDS = ['CREATE', '+', 'DONATE']
const SUBTITLE_WORDS = ['TO', 'FIGHT', 'THE', 'ABUSE', 'AGAINST', 'WOMEN']
const DESCRIPTION_WORDS =
  "A safe future for women won't happen by itself. We have to design it. Create and donate to our logo by contributing your own unique female symbol. Let's protect women by design, one symbol at a time. POWA supports women experiencing gender-based violence, providing them with essential services, legal support and safe shelter.".split(
    ' ',
  )

export function HeroSection(props: HeroSectionProps) {
  let sectionRef: HTMLElement | undefined
  let bgRef: HTMLImageElement | undefined
  let contentRef: HTMLDivElement | undefined
  let ctaRef: HTMLButtonElement | undefined
  let scrimRef: HTMLDivElement | undefined
  let hasAnimated = false

  onMount(() => {
    const ctx = gsap.context(() => {
      if (bgRef && sectionRef) {
        gsap.fromTo(
          bgRef,
          { scale: 1.04, yPercent: 0 },
          {
            scale: 1,
            yPercent: 16,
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

    // Exact POWA fade-in shadow transition (1.4s ease)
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
        stagger: 0.015,
        ease: 'power3.out',
      },
    )

    if (ctaRef) {
      gsap.fromTo(
        ctaRef,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.6, delay: 0.35, ease: 'power2.out' },
      )
    }
  })

  return (
    <section
      ref={sectionRef}
      class="relative h-[100svh] w-full overflow-hidden bg-black text-white flex flex-col justify-center items-center"
    >
      {/* Background photo */}
      <img
        ref={bgRef}
        src="/assets/powa/hero.jpeg"
        alt="decorative image"
        class="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
      />

      {/* Exact POWA fade-in shadow overlay: 38% full tint + bottom 63% gradient (0 -> rgba(0,0,0,0.65)) */}
      <div
        ref={scrimRef}
        aria-hidden="true"
        class="absolute inset-0 pointer-events-none select-none opacity-0"
      >
        <div class="absolute inset-0 bg-black/38" />
        <div
          class="absolute bottom-0 left-0 right-0 h-[63%]"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.65) 100%)',
          }}
        />
      </div>

      {/* Exact Land_content geometry locked to 1520x848 target measurements */}
      <div
        ref={contentRef}
        class="relative z-10 top-[max(2.5625rem,28.7px)] flex flex-col items-center justify-center text-center px-[max(1.5rem,16.8px)] gap-[12px] md:gap-[15px]"
      >
        {/* H1: exact 131.25px @ 1520w, Figtree 800 italic, line-height 80%, tracking -0.02em */}
        <h1 class="font-extrabold italic uppercase whitespace-nowrap text-[max(3.375rem,37.8px)] md:text-[min(8.635vw,131.25px)] leading-[0.8] tracking-[-0.02em] text-white">
          <For each={TITLE_WORDS}>
            {(word, i) => (
              <>
                <span class="inline-block overflow-hidden align-top pr-[0.06em]">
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

        {/* Subtitle: exact 62.82px @ 1520w, Figtree 800 italic, line-height 80%, tracking -0.02em */}
        <span class="font-extrabold italic uppercase sm:whitespace-nowrap text-[max(2rem,22.4px)] md:text-[min(4.132vw,62.82px)] leading-[0.8] tracking-[-0.02em] text-white">
          <For each={SUBTITLE_WORDS}>
            {(word, i) => (
              <>
                <span class="inline-block overflow-hidden align-top pr-[0.06em]">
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

        {/* Description: exact 525px wide, 15px, line-height 1.05, tracking -0.02em, #fff */}
        <p class="mt-[12px] md:mt-[15px] max-w-[max(24.375rem,273px)] md:max-w-[525px] text-[13px] md:text-[15px] leading-[1.15] md:leading-[1.05] tracking-[-0.02em] font-normal text-white text-center">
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
      </div>

      {/* Bottom centered pill CTA: exact 216x46, #a133ff, 13.13px semibold, radius 56.25px */}
      <button
        ref={ctaRef}
        type="button"
        onClick={() => props.onCtaClick?.()}
        class="absolute bottom-[38px] left-1/2 -translate-x-1/2 z-10 inline-flex items-center justify-center w-[216px] h-[46px] rounded-[56.25px] bg-[#a133ff] hover:bg-[#b35efd] text-white text-[13.1333px] font-semibold uppercase leading-[1.1] tracking-[0.08em] transition-colors duration-200 cursor-pointer opacity-0 whitespace-nowrap"
      >
        DONATE AND CREATE
      </button>
    </section>
  )
}
