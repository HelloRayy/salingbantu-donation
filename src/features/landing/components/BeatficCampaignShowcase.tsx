import { For, createSignal, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight } from 'lucide-solid'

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

const LIVE_FEED_SAMPLES = [
  { name: 'Nadia Kusuma', amount: 500000, time: 'Baru saja' },
  { name: 'Anonim', amount: 1000000, time: 'Baru saja' },
  { name: 'Raka Pratama', amount: 250000, time: 'Baru saja' },
  { name: 'Siti Rahmawati', amount: 350000, time: 'Baru saja' },
  { name: 'Dimas Wijaya', amount: 150000, time: 'Baru saja' },
]

const GOAL_AMOUNT = 200_000_000

function formatRupiah(amount: number): string {
  return 'Rp ' + amount.toLocaleString('id-ID')
}

function formatJutaShort(amount: number): string {
  const juta = (amount / 1_000_000).toFixed(1).replace('.', ',')
  return `Rp ${juta} juta`
}

export interface BeatficCampaignShowcaseProps {
  onDonateClick?: () => void
}

/**
 * Section 3:
 * 1) GoFundMe-inspired ultra-clean centered transparency statement + progress bar + realtime donor ticker
 * 2) Numbered global solidarity list (01..06) with directional rolling curtain hover
 */
export function BeatficCampaignShowcase(props: BeatficCampaignShowcaseProps) {
  let rootRef: HTMLElement | undefined
  let listRef: HTMLDivElement | undefined

  const [totalRaised, setTotalRaised] = createSignal(148_500_000)
  const [donorCount, setDonorCount] = createSignal(412)
  const [latestDonor, setLatestDonor] = createSignal(LIVE_FEED_SAMPLES[0])
  const [pulseHighlight, setPulseHighlight] = createSignal(false)

  const progressPct = () =>
    Math.min(100, Math.round((totalRaised() / GOAL_AMOUNT) * 100))

  onMount(() => {
    if (!rootRef || typeof window === 'undefined') return

    // Gentle realtime donor simulation ticker
    let sampleIdx = 1
    let flashTimer: number | undefined
    const intervalId = window.setInterval(() => {
      const next = LIVE_FEED_SAMPLES[sampleIdx % LIVE_FEED_SAMPLES.length]
      sampleIdx += 1
      setTotalRaised((prev) => prev + next.amount)
      setDonorCount((prev) => prev + 1)
      setLatestDonor(next)
      setPulseHighlight(true)
      window.clearTimeout(flashTimer)
      flashTimer = window.setTimeout(() => setPulseHighlight(false), 1100)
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
      window.clearTimeout(flashTimer)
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
      {/* PART 1: GoFundMe-Inspired Clean Centered Transparency Statement + Live Donation */}
      <div class="sb-gf-statement relative w-full bg-white text-[#111111] py-24 sm:py-32 px-5 sm:px-8 border-t border-black/[0.06]">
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

          {/* Clean GoFundMe Progress Meter */}
          <div class="sb-gf-reveal mt-9 max-w-[520px] mx-auto text-left">
            <div class="flex items-baseline justify-between gap-2 tabular-nums">
              <div>
                <span class="text-[22px] sm:text-[26px] font-bold tracking-[-0.025em] text-[#111111]">
                  {formatRupiah(totalRaised())}
                </span>
                <span class="ml-1.5 text-[14px] text-[#767978]">dari Rp 200 jt</span>
              </div>
              <span class="text-[13px] font-semibold text-[#045d36]">
                {progressPct()}%
              </span>
            </div>

            <div class="mt-2.5 h-[10px] w-full rounded-full bg-[#eceae6] overflow-hidden">
              <div
                class="h-full rounded-full bg-[#045d36] transition-all duration-500 ease-out"
                style={{ width: `${progressPct()}%` }}
              />
            </div>

            <div class="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#767978] tabular-nums">
              <span>
                8 hari tersisa · <strong class="text-[#111111]">{donorCount()}</strong> donasi
              </span>
              <span>Tersalurkan 68% (Rp 101,5 jt)</span>
            </div>
          </div>

          {/* Subtle Realtime Incoming Donation Pill */}
          <div class="sb-gf-reveal mt-7 flex flex-col items-center gap-5">
            <div
              class={`inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-[13px] transition-colors duration-300 ${
                pulseHighlight()
                  ? 'bg-[#e9f6ef] border-[#045d36]/20 text-[#045d36]'
                  : 'bg-[#f6f4f2] border-black/[0.07] text-[#242424]'
              }`}
            >
              <span class="w-2 h-2 rounded-full bg-[#1fec81] shadow-[0_0_0_3px_rgba(31,236,129,0.25)] shrink-0" />
              <span class="tabular-nums">
                <strong class="font-semibold text-[#111111]">{latestDonor().name}</strong> baru
                berdonasi{' '}
                <strong class="font-semibold text-[#045d36]">
                  {formatRupiah(latestDonor().amount)}
                </strong>{' '}
                · {latestDonor().time}
              </span>
            </div>

            <button
              type="button"
              onClick={() => props.onDonateClick?.()}
              class="inline-flex items-center gap-2 rounded-full bg-[#111111] hover:bg-[#262626] active:scale-[0.97] text-white text-[14px] font-semibold px-7 py-3.5 transition-all duration-150 cursor-pointer"
            >
              <span>Donasi Sekarang</span>
              <ArrowUpRight class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* PART 2: beatfic.jp Numbered List (01..06) with Compact Padding & Deep Plum Curtain Hover */}
      <div class="relative w-full bg-[#f6f4f2] text-[#242424] pt-12 sm:pt-16 pb-12 sm:pb-16">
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
