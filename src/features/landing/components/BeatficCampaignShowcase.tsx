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

function formatRupiahFull(amount: number): string {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID')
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
      countTween?.kill()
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
      <div class="sb-gf-statement relative w-full bg-white text-[#111111] pt-16 sm:pt-24 pb-20 sm:pb-24 px-5 sm:px-8">
        <div class="max-w-[960px] mx-auto text-center">
          <div class="sb-gf-reveal inline-flex items-center gap-2 rounded-[6px] bg-[#ccf85e] px-3 py-1.5 text-[12px] font-semibold tracking-[-0.01em] text-[#111111]">
            <span>Tanpa Biaya Potongan · 100% Terbuka</span>
          </div>

          <p class="sb-gf-reveal mt-6 text-[18px] sm:text-[22px] font-semibold tracking-[-0.02em] text-[#111111]/85">
            Lebih dari
          </p>

          <h2 class="sb-gf-reveal mt-1 font-bold text-[clamp(2.65rem,8.2vw,6rem)] leading-[0.96] tracking-[-0.03em] text-[#111111] tabular-nums whitespace-nowrap">
            {formatRupiahFull(totalRaised())}
          </h2>

          <div class="sb-gf-reveal mt-4 inline-flex items-center gap-2 rounded-full border border-[#111111]/10 bg-[#f6f6f6] px-3.5 py-1.5 text-[12px] sm:text-[13px] font-medium text-[#4a4d4c] tabular-nums">
            <span class="h-2 w-2 rounded-full bg-[#1fec81]" aria-hidden="true" />
            <span>
              Terkumpul secara realtime dari{' '}
              <strong class="font-semibold text-[#111111]">{donorCount()} donatur terverifikasi</strong>
            </span>
          </div>

          <p class="sb-gf-reveal mt-4 max-w-[460px] mx-auto text-[14px] sm:text-[15px] leading-[1.6] text-[#6b6f6e] text-balance">
            Mulai berdonasi dalam hitungan detik lewat QRIS dan pantau penyaluran dana
            langsung di halaman ini.
          </p>
        </div>
      </div>

      {/* PART 2: beatfic.jp Numbered List (01..06) on matching #ffffff */}
      <div class="relative w-full bg-white text-[#242424] pt-8 sm:pt-12 pb-16 sm:pb-20">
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
                  <div class="hidden lg:flex h-[64px] shrink-0 items-center border-b border-black/15 bg-white text-[#242424]">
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
                  <div class="flex h-[64px] shrink-0 items-center border-b border-black/15 bg-white text-[#242424]">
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
