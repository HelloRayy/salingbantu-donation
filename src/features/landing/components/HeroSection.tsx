import { For, createEffect, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export interface HeroSectionProps {
  ready?: boolean
  heroImage?: string
  title?: string
  subtitle?: string
  story?: string
  accentColor?: string
}

const DEFAULT_TITLE = 'BANTU + PULIHKAN'
const DEFAULT_SUBTITLE = 'TANGGAP DARURAT BANJIR SUMATRA'
const DEFAULT_STORY =
  'Ribuan warga terdampak banjir bandang membutuhkan air bersih, makanan hangat, selimut, dan layanan medis darurat. Setiap donasi uang yang masuk dicatat terbuka dan langsung disalurkan ke titik pengungsian prioritas.'

export function HeroSection(props: HeroSectionProps) {
  let sectionRef: HTMLElement | undefined
  let bgRef: HTMLImageElement | undefined
  let contentRef: HTMLDivElement | undefined
  let hasAnimated = false

  onMount(() => {
    const ctx = gsap.context(() => {
      if (bgRef && sectionRef) {
        gsap.fromTo(
          bgRef,
          { scale: 1, yPercent: 0 },
          {
            scale: 1.08,
            yPercent: 0,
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

    const words = contentRef.querySelectorAll('.powa-word')
    gsap.fromTo(
      words,
      { y: '101%' },
      {
        y: '0%',
        duration: 1,
        stagger: 0.01,
        ease: 'power4.inOut',
      },
    )
  })

  const titleWords = () => (props.title?.trim() || DEFAULT_TITLE).split(/\s+/)
  const subtitleWords = () => (props.subtitle?.trim() || DEFAULT_SUBTITLE).split(/\s+/)
  const descriptionWords = () => (props.story?.trim() || DEFAULT_STORY).split(/\s+/)
  const heroSrc = () => props.heroImage || '/assets/powa/hero.jpeg'

  return (
    <section
      ref={sectionRef}
      class="sticky top-0 z-0 h-[100svh] w-full overflow-hidden bg-black text-white flex flex-col justify-center items-center"
    >
      {/* Background photo */}
      <img
        ref={bgRef}
        src={heroSrc()}
        alt={props.title || 'Kampanye Utama SalingBantu'}
        class="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
      />

      {/* Fade-in shadow overlay ready immediately when waterfall lands on hero */}
      <div
        aria-hidden="true"
        class="absolute inset-0 pointer-events-none select-none opacity-100"
      >
        <div class="sb-stone-grain absolute inset-0 opacity-40 mix-blend-overlay" />
        <div class="absolute inset-0 bg-black/45" />
        <div
          class="absolute bottom-0 left-0 right-0 h-[63%]"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.72) 100%)',
          }}
        />
      </div>

      {/* Exact Land_content geometry locked to 1520x848 target measurements */}
      <div
        ref={contentRef}
        class="relative z-10 top-[max(2.5625rem,28.7px)] flex flex-col items-center justify-center text-center px-[max(1.5rem,16.8px)] gap-[12px] md:gap-[15px] max-w-[95vw]"
      >
        {/* H1: exact 131.25px @ 1520w, Figtree 800 italic, line-height 80%, tracking -0.02em */}
        <h1 class="font-extrabold italic uppercase text-balance text-[max(2.75rem,36px)] md:text-[min(8.2vw,124px)] leading-[0.86] tracking-[-0.02em] text-white">
          <For each={titleWords()}>
            {(word, i) => (
              <>
                <span class="inline-block overflow-hidden align-top pr-[0.06em]">
                  <span
                    class="powa-word inline-block will-change-transform"
                    style={{ transform: props.ready ? 'translate(0, 0%)' : 'translate(0, 101%)' }}
                  >
                    {word}
                  </span>
                </span>
                {i() < titleWords().length - 1 ? ' ' : ''}
              </>
            )}
          </For>
        </h1>

        {/* Subtitle: exact 62.82px @ 1520w, Figtree 800 italic, line-height 80%, tracking -0.02em */}
        <span
          class="font-extrabold italic uppercase text-balance text-[max(1.65rem,21px)] md:text-[min(3.9vw,58px)] leading-[0.88] tracking-[-0.02em]"
          style={{ color: props.accentColor ? '#ffffff' : '#ffffff' }}
        >
          <For each={subtitleWords()}>
            {(word, i) => (
              <>
                <span class="inline-block overflow-hidden align-top pr-[0.06em]">
                  <span
                    class="powa-word inline-block will-change-transform"
                    style={{ transform: props.ready ? 'translate(0, 0%)' : 'translate(0, 101%)' }}
                  >
                    {word}
                  </span>
                </span>
                {i() < subtitleWords().length - 1 ? ' ' : ''}
              </>
            )}
          </For>
        </span>

        {/* Description: exact 525px wide, 15px, line-height 1.05, tracking -0.02em, #fff */}
        <p class="mt-[12px] md:mt-[15px] max-w-[max(24.375rem,273px)] md:max-w-[540px] text-[13px] md:text-[15px] leading-[1.25] md:leading-[1.2] tracking-[-0.01em] font-normal text-white/95 text-center">
          <For each={descriptionWords()}>
            {(word, i) => (
              <>
                <span class="inline-block overflow-hidden align-top">
                  <span
                    class="powa-word inline-block will-change-transform"
                    style={{ transform: props.ready ? 'translate(0, 0%)' : 'translate(0, 101%)' }}
                  >
                    {word}
                  </span>
                </span>
                {i() < descriptionWords().length - 1 ? ' ' : ''}
              </>
            )}
          </For>
        </p>
      </div>
    </section>
  )
}
