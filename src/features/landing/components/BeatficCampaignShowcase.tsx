import { createSignal, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { IndonesiaImpactMap } from './IndonesiaImpactMap'

gsap.registerPlugin(ScrollTrigger)

const LIVE_INCREMENTS = [500_000, 1_000_000, 250_000, 350_000, 150_000]

function formatRupiahFull(amount: number): string {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID')
}

export interface BeatficCampaignShowcaseProps {
  onDonateClick?: () => void
}

/**
 * Section 3:
 * 1) Pure GoFundMe-inspired centered realtime counter on #ffffff with oval top arch from #e9e6e2
 * 2) Interactive Open-Source Indonesia Map (hover/click per island reveals region impact card)
 */
export function BeatficCampaignShowcase(props: BeatficCampaignShowcaseProps) {
  let rootRef: HTMLElement | undefined

  const [totalRaised, setTotalRaised] = createSignal(148_500_000)
  const [donorCount, setDonorCount] = createSignal(412)

  onMount(() => {
    if (!rootRef || typeof window === 'undefined') return

    // Gentle realtime total counter tick with smooth number roll
    let sampleIdx = 0
    const counterObj = { val: totalRaised() }
    let countTween: gsap.core.Tween | undefined

    const intervalId = window.setInterval(() => {
      const inc = LIVE_INCREMENTS[sampleIdx % LIVE_INCREMENTS.length]
      sampleIdx += 1
      const target = counterObj.val + inc
      setDonorCount((prev) => prev + 1)

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        counterObj.val = target
        setTotalRaised(target)
      } else {
        countTween?.kill()
        countTween = gsap.to(counterObj, {
          val: target,
          duration: 0.9,
          ease: 'power2.out',
          onUpdate: () => setTotalRaised(Math.round(counterObj.val)),
        })
      }
    }, 6500)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      if (!reducedMotion) {
        gsap.fromTo(
          '.sb-gf-reveal',
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.sb-gf-statement',
              start: 'top 78%',
              once: true,
            },
          },
        )
      }
    }, rootRef)

    onCleanup(() => {
      window.clearInterval(intervalId)
      countTween?.kill()
      ctx.revert()
    })
  })

  return (
    <section ref={rootRef} id="kampanye-aktif" class="relative z-20 w-full bg-[#e9e6e2]">
      {/* Gentle Convex Oval Arch Transition at TOP (#e9e6e2 IntroSnapGallery -> #ffffff Section 3) */}
      <div
        aria-hidden="true"
        class="pointer-events-none relative w-full h-[48px] sm:h-[76px] overflow-hidden leading-none bg-[#e9e6e2]"
      >
        <svg
          viewBox="0 0 1440 76"
          preserveAspectRatio="none"
          class="w-full h-full block"
        >
          <path d="M0,76 Q720,0 1440,76 L1440,76 L0,76 Z" fill="#ffffff" />
        </svg>
      </div>

      {/* PART 1: Monumental Realtime Counter (TeamSeas-style) + GoFundMe Clean Statement */}
      <div class="sb-gf-statement relative w-full bg-white text-[#111111] pt-16 sm:pt-24 pb-16 sm:pb-20 px-5 sm:px-8">
        <div class="max-w-[960px] mx-auto text-center">
          <div class="sb-gf-reveal inline-flex items-center gap-2 rounded-[6px] bg-[#ccf85e] px-3 py-1.5 text-[12px] font-semibold tracking-[-0.01em] text-[#111111]">
            <span>Tanpa Biaya Potongan · 100% Terbuka</span>
          </div>

          <p class="sb-gf-reveal mt-6 text-[18px] sm:text-[22px] font-semibold tracking-[-0.02em] text-[#111111]/85">
            Lebih dari
          </p>

          <h2 class="sb-gf-reveal mt-1 font-bold text-[clamp(1.85rem,8.2vw,6rem)] leading-[0.96] tracking-[-0.03em] text-[#111111] tabular-nums whitespace-nowrap">
            {formatRupiahFull(totalRaised())}
          </h2>

          <p class="sb-gf-reveal mt-4 text-[14px] sm:text-[15px] leading-snug tracking-[-0.01em] text-[#555857]">
            Terkumpul secara realtime dari{' '}
            <strong class="font-semibold text-[#111111] tabular-nums">
              {donorCount().toLocaleString('id-ID')} donatur terverifikasi
            </strong>
          </p>

          <p class="sb-gf-reveal mt-5 max-w-[520px] mx-auto text-[15px] sm:text-[16px] leading-[1.6] text-[#555857]">
            Mulai berdonasi dalam hitungan detik lewat QRIS dan pantau penyaluran dana
            langsung di halaman ini.
          </p>
        </div>
      </div>

      {/* PART 2: Interactive Indonesia Impact Map */}
      <IndonesiaImpactMap onDonateClick={props.onDonateClick} />
    </section>
  )
}
