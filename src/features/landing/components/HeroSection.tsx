import { For, createEffect, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export interface HeroSectionProps {
  ready?: boolean
}

const TITLE_WORDS = ['SALING', '+', 'BANTU']
const SUBTITLE_WORDS = ['DARURAT', 'KABUT', 'ASAP', 'KALIMANTAN']
const DESCRIPTION_WORDS =
  'Satu langkah kecil hari ini berarti napas baru bagi ribuan keluarga di Kalimantan. Salurkan bantuanmu dalam hitungan detik melalui QRIS tanpa potongan administrasi, dan pantau langsung realisasi setiap paket medis, logistik pemadam, hingga pemulihan lahan gambut di halaman ini.'.split(
    ' ',
  )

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

  return (
    <section
      ref={sectionRef}
      class="sticky top-0 z-0 h-[100svh] w-full overflow-hidden bg-black text-white flex flex-col justify-center items-center"
    >
      {/* Background photo */}
      <img
        ref={bgRef}
        src="/assets/kalimantan/hero-2.avif"
        alt="Relawan menghadapi kebakaran hutan gambut di Kalimantan"
        fetchpriority="high"
        decoding="async"
        class="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
      />

      {/* Subtle atmospheric scrim so white headline pops while embers stay vivid */}
      <div
        aria-hidden="true"
        class="absolute inset-0 pointer-events-none select-none opacity-100"
      >
        <div class="sb-stone-grain absolute inset-0 opacity-30 mix-blend-overlay" />
        <div
          class="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 72% 60% at 50% 48%, rgba(0, 0, 0, 0.44) 0%, rgba(0, 0, 0, 0.24) 58%, rgba(0, 0, 0, 0.46) 100%)',
          }}
        />
        <div
          class="absolute bottom-0 left-0 right-0 h-[48%]"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.72) 100%)',
          }}
        />
      </div>

      {/* Exact Land_content geometry locked with calibrated -54px vertical offset */}
      <div
        ref={contentRef}
        class="relative z-10 top-[max(2.5625rem,28.7px)] -translate-y-[54px] flex flex-col items-center justify-center text-center px-[max(1.5rem,16.8px)] gap-[12px] md:gap-[15px]"
      >
        {/* H1: exact 131.25px @ 1520w, Figtree 800 italic, line-height 80%, tracking -0.02em */}
        <h1 class="font-extrabold italic uppercase whitespace-nowrap text-[clamp(2rem,9.2vw,3.375rem)] md:text-[min(8.635vw,131.25px)] leading-[0.8] tracking-[-0.02em] text-white">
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
        <span class="font-extrabold italic uppercase sm:whitespace-nowrap text-[clamp(1.25rem,5.4vw,2rem)] md:text-[min(4.132vw,62.82px)] leading-[0.8] tracking-[-0.02em] text-white">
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
    </section>
  )
}
