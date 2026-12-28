import { For, createSignal, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

interface ImpactListItem {
  num: string
  title: string
  meta: string
}

const IMPACT_LIST: ImpactListItem[] = [
  { num: '01', title: 'Indonesia ／ Nusantara', meta: '184 Donatur · Rp 62.500.000' },
  { num: '02', title: 'Japan ／ 日本', meta: '68 Donatur · Rp 28.400.000' },
  { num: '03', title: 'Singapore ／ 新加坡', meta: '52 Donatur · Rp 21.800.000' },
  { num: '04', title: 'Malaysia ／ Kuala Lumpur', meta: '44 Donatur · Rp 15.200.000' },
  { num: '05', title: 'South Korea ／ 대한민국', meta: '36 Donatur · Rp 12.100.000' },
  { num: '06', title: 'Australia ／ Sydney & Melbourne', meta: '28 Donatur · Rp 8.500.000' },
]

const LIVE_INCREMENTS = [500_000, 1_000_000, 250_000, 350_000, 150_000]

function formatJutaShort(amount: number): string {
  const juta = (amount / 1_000_000).toFixed(1).replace('.', ',')
  return `Rp ${juta} juta`
}

export interface BeatficCampaignShowcaseProps {
  onDonateClick?: () => void
}

/**
 * Section 3:
 * 1) Pure GoFundMe-inspired centered statement on #ffffff with smooth convex oval arch transition into #f6f4f2
 * 2) Numbered global solidarity list (01..06) with directional rolling curtain hover
 */
export function BeatficCampaignShowcase(props: BeatficCampaignShowcaseProps) {
  let rootRef: HTMLElement | undefined
  let listRef: HTMLDivElement | undefined

  const [totalRaised, setTotalRaised] = createSignal(148_500_000)

  onMount(() => {
    if (!rootRef || typeof window === 'undefined') return

    // Gentle realtime total counter tick
    let sampleIdx = 0
    const intervalId = window.setInterval(() => {
      const inc = LIVE_INCREMENTS[sampleIdx % LIVE_INCREMENTS.length]
      sampleIdx += 1
      setTotalRaised((prev) => prev + inc)
    }, 6500)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isTabletOrBelow = window.innerWidth <= 1024

    const ctx = gsap.context(() => {
      if (!reducedMotion && !isTabletOrBelow) {
        gsap.set('.sb-member-wrapper', { y: 0 })
      } else {
        gsap.set('.sb-member-wrapper', { y: -128 })
      }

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
      ctx.revert()
    })
  })

  const handleRowEnter = (e: MouseEvent) => {
    if (window.innerWidth <= 1024) return
    const btn = e.currentTarget as HTMLElement
    const wrapper = btn.querySelector<HTMLElement>('.sb-member-wrapper')
    if (wrapper) {
      const rect = btn.getBoundingClientRect()
      const enterFromTop = e.clientY < rect.top + rect.height / 2
      gsap.set(wrapper, { y: enterFromTop ? -128 : 0 })
      gsap.to(wrapper, { y: -64, duration: 0.24, ease: 'power3.out', overwrite: 'auto' })
    }
  }

  const handleRowLeave = (e: MouseEvent) => {
    if (window.innerWidth <= 1024) return
    const btn = e.currentTarget as HTMLElement
    const wrapper = btn.querySelector<HTMLElement>('.sb-member-wrapper')
    if (wrapper) {
      const rect = btn.getBoundingClientRect()
      const leavingFromTop = e.clientY < rect.top + rect.height / 2
      gsap.to(wrapper, {
        y: leavingFromTop ? -128 : 0,
        duration: 0.24,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    }
  }

  return (
    <section ref={rootRef} id="kampanye-aktif" class="relative z-20 w-full">
      {/* PART 1: Pure GoFundMe-Inspired Centered Statement + Oval Arch Color Transition */}
      <div class="sb-gf-statement relative w-full bg-white text-[#111111] pt-24 sm:pt-32 pb-28 sm:pb-36 px-5 sm:px-8">
        <div class="max-w-[760px] mx-auto text-center">
          <div class="sb-gf-reveal inline-flex items-center gap-2 rounded-[6px] bg-[#ccf85e] px-3 py-1.5 text-[12px] font-semibold tracking-[-0.01em] text-[#111111]">
            <span>Tanpa Biaya Potongan · 100% Terbuka</span>
          </div>

          <h2 class="sb-gf-reveal mt-5 font-extrabold text-[clamp(2.15rem,5vw,3.5rem)] leading-[1.08] tracking-[-0.03em] text-[#111111] text-balance tabular-nums">
            Lebih dari {formatJutaShort(totalRaised())}
            <br />
            terkumpul secara realtime.*
          </h2>

          <p class="sb-gf-reveal mt-4 max-w-[540px] mx-auto text-[15px] sm:text-[17px] leading-[1.55] text-[#4a4d4c]">
            Mulai berdonasi dalam hitungan detik lewat QRIS dan pantau penyaluran dana
            langsung di halaman ini.
          </p>
        </div>

        {/* Gentle Convex Oval Arch Transition (#ffffff -> #f6f4f2) */}
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-0 bottom-0 h-[44px] sm:h-[68px] overflow-hidden leading-none"
        >
          <svg
            viewBox="0 0 1440 72"
            preserveAspectRatio="none"
            class="w-full h-full block"
          >
            <path d="M0,72 Q720,0 1440,72 L1440,72 L0,72 Z" fill="#f6f4f2" />
          </svg>
        </div>
      </div>

      {/* PART 2: beatfic.jp Numbered List (01..06) with Compact Padding & Deep Plum Curtain Hover */}
      <div class="relative w-full bg-[#f6f4f2] text-[#242424] pt-8 sm:pt-12 pb-12 sm:pb-16">
        <div class="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 pb-8 sm:pb-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div class="lg:col-span-7">
            <span class="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b6b6b]">
              Solidaritas Global
            </span>
            <h2 class="mt-2 font-bold text-[clamp(1.85rem,4vw,3.15rem)] leading-[1.0] tracking-[-0.025em] text-[#242424]">
              Dukungan datang dari berbagai negara.
            </h2>
          </div>
          <div class="lg:col-span-5 lg:text-right">
            <p class="text-xs sm:text-[13.5px] leading-[1.6] text-[#6b6b6b] max-w-md lg:ml-auto">
              Setiap baris mencatat kontribusi donatur lintas negara yang terverifikasi masuk ke kampanye aktif.
            </p>
          </div>
        </div>

        {/* Numbered Rows (64px window + 192px 3-slot directional rolling curtain) */}
        <div ref={listRef} class="relative border-t border-black/15">
          <For each={IMPACT_LIST}>
            {(item) => (
              <button
                type="button"
                onMouseEnter={handleRowEnter}
                onMouseLeave={handleRowLeave}
                onClick={() => props.onDonateClick?.()}
                class="sb-list-row block w-full h-[64px] overflow-hidden text-left cursor-pointer"
              >
                <div class="sb-member-wrapper flex flex-col lg:h-[192px] will-change-transform">
                  {/* Slot 0 (Top): Light default */}
                  <div class="hidden lg:flex h-[64px] shrink-0 items-center border-b border-black/15 bg-[#f6f4f2] text-[#242424]">
                    <div class="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-12 items-center gap-3">
                      <span class="col-span-1 text-[12px] font-semibold tabular-nums text-[#6b6b6b]">
                        {item.num}
                      </span>
                      <span class="col-span-7 text-[16px] font-semibold tracking-[-0.01em]">
                        {item.title}
                      </span>
                      <span class="col-span-4 text-right text-[13px] text-[#6b6b6b] tabular-nums">
                        {item.meta}
                      </span>
                    </div>
                  </div>

                  {/* Slot 1 (Middle): Deep Plum inverted hover state */}
                  <div class="hidden lg:flex h-[64px] shrink-0 items-center border-b border-[#a133ff]/30 bg-[#241436] text-[#f6f4f2]">
                    <div class="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-12 items-center gap-3">
                      <span class="col-span-1 text-[12px] font-semibold tabular-nums text-[#d7aaff]">
                        {item.num}
                      </span>
                      <span class="col-span-7 text-[16px] font-semibold tracking-[-0.01em]">
                        {item.title}
                      </span>
                      <span class="col-span-4 text-right text-[12px] font-semibold uppercase tracking-[0.08em] text-[#d7aaff]">
                        Donasi Sekarang &#8594;
                      </span>
                    </div>
                  </div>

                  {/* Slot 2 (Bottom): Light default (also visible on mobile/tablet <=1024px) */}
                  <div class="flex h-[64px] shrink-0 items-center border-b border-black/15 bg-[#f6f4f2] text-[#242424]">
                    <div class="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-12 items-center gap-3">
                      <span class="col-span-2 sm:col-span-1 text-[11px] sm:text-[12px] font-semibold tabular-nums text-[#6b6b6b]">
                        {item.num}
                      </span>
                      <span class="col-span-10 sm:col-span-7 text-sm sm:text-[16px] font-semibold tracking-[-0.01em]">
                        {item.title}
                      </span>
                      <span class="col-span-10 col-start-3 sm:col-span-4 sm:col-start-auto sm:text-right text-xs sm:text-[13px] text-[#6b6b6b] tabular-nums">
                        {item.meta}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            )}
          </For>
        </div>
      </div>
    </section>
  )
}
