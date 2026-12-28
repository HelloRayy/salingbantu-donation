import { For, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRight } from 'lucide-solid'

gsap.registerPlugin(ScrollTrigger)

const MOSAIC_IMAGES = [
  '/assets/powa/gallery-1.jpg',
  '/assets/powa/gallery-2.jpg',
  '/assets/powa/gallery-3.jpg',
  '/assets/powa/gallery-4.jpg',
  '/assets/powa/hero.jpeg',
  '/assets/powa/gallery-5.jpg',
  '/assets/powa/gallery-6.jpg',
  '/assets/powa/gallery-7.jpg',
  '/assets/powa/preloader-1.webp',
]

interface ImpactListItem {
  num: string
  title: string
  meta: string
  image: string
}

const IMPACT_LIST: ImpactListItem[] = [
  {
    num: '01',
    title: 'Indonesia ／ Nusantara',
    meta: '184 Donatur · Rp 62.500.000',
    image: '/assets/powa/gallery-1.jpg',
  },
  {
    num: '02',
    title: 'Japan ／ 日本',
    meta: '68 Donatur · Rp 28.400.000',
    image: '/assets/powa/gallery-4.jpg',
  },
  {
    num: '03',
    title: 'Singapore ／ 新加坡',
    meta: '52 Donatur · Rp 21.800.000',
    image: '/assets/powa/gallery-5.jpg',
  },
  {
    num: '04',
    title: 'Malaysia ／ Kuala Lumpur',
    meta: '44 Donatur · Rp 15.200.000',
    image: '/assets/powa/gallery-2.jpg',
  },
  {
    num: '05',
    title: 'South Korea ／ 대한민국',
    meta: '36 Donatur · Rp 12.100.000',
    image: '/assets/powa/gallery-3.jpg',
  },
  {
    num: '06',
    title: 'Australia ／ Sydney & Melbourne',
    meta: '28 Donatur · Rp 8.500.000',
    image: '/assets/powa/gallery-6.jpg',
  },
]

export interface BeatficCampaignShowcaseProps {
  onDonateClick?: () => void
  mosaicImages?: string[]
  accentColor?: string
}

/**
 * Section 3: Exact beatfic.jp 2-part architecture:
 * 1) 3x3 mosaic highlight grid with scroll-scrubbed editorial copy
 * 2) Numbered list (01..06) with floating GSAP mouse-follow image preview
 */
export function BeatficCampaignShowcase(props: BeatficCampaignShowcaseProps) {
  let rootRef: HTMLElement | undefined
  let listRef: HTMLDivElement | undefined

  onMount(() => {
    if (!rootRef || typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const isMobile = window.innerWidth <= 767
    const isTabletOrBelow = window.innerWidth <= 1024

    const ctx = gsap.context(() => {
      // Single calm zoom-out: fullscreen (scale 1) -> 3x3 mosaic (scale 0.44) without conflicting column parallax
      gsap.fromTo(
        '.sb-project-all-inner',
        { scale: 1 },
        {
          scale: isMobile ? 0.5 : 0.44,
          ease: 'none',
          scrollTrigger: {
            trigger: '.sb-mosaic-scene',
            start: 'top top',
            end: '85% bottom',
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        },
      )

      // Smooth brightness dim (0.85 -> 0.28) so foreground text stays effortless to read
      if (!isMobile) {
        gsap.fromTo(
          '.sb-mosaic-img',
          { filter: 'brightness(0.85)' },
          {
            filter: 'brightness(0.28)',
            ease: 'none',
            scrollTrigger: {
              trigger: '.sb-mosaic-scene',
              start: 'top top',
              end: '85% bottom',
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          },
        )
      }

      // Smooth 48vh upward scroll motion that parks cleanly in the upper-left (never overlaps bottom dock)
      gsap.fromTo(
        '.sb-mosaic-text',
        { y: '48vh', opacity: 0.75 },
        {
          y: '0vh',
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.sb-mosaic-scene',
            start: 'top top',
            end: '85% bottom',
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        },
      )

      // Bottom transparency bar appears smoothly and progress bar fills left -> right
      gsap.fromTo(
        '.sb-transparency-dock',
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: '.sb-mosaic-scene',
            start: '45% bottom',
            end: '75% bottom',
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        },
      )

      gsap.fromTo(
        '.sb-transparency-fill',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.sb-mosaic-scene',
            start: '50% bottom',
            end: 'bottom 92%',
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        },
      )

      // Numbered list: clip-path reveal on mobile/tablet, initial -128px (2x64px) curtain position on desktop
      if (isTabletOrBelow) {
        gsap.fromTo(
          '.sb-list-row',
          { clipPath: 'inset(100% 0 0 0)' },
          {
            clipPath: 'inset(0% 0 0 0)',
            duration: 0.55,
            stagger: 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: listRef,
              start: 'top 82%',
              once: true,
            },
          },
        )
      } else {
        gsap.set('.sb-member-wrapper', { y: -128 })
      }
    }, rootRef)

    onCleanup(() => ctx.revert())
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

  const mosaic = () =>
    props.mosaicImages && props.mosaicImages.length >= 9 ? props.mosaicImages : MOSAIC_IMAGES
  const accent = () => props.accentColor || '#d7aaff'

  return (
    <section ref={rootRef} id="kampanye-aktif" class="relative z-20 w-full">
      {/* PART 1: Calm Sticky Full-Bleed -> 3x3 Mosaic Zoom-Out */}
      <div class="sb-mosaic-scene relative w-full min-h-[175vh] bg-[#141414] text-white">
        {/* Sticky 100vh background mosaic stage */}
        <div class="sticky top-0 h-[100vh] w-full overflow-hidden flex items-center justify-center">
          {/* 3-Column Mosaic Wrapper (each tile is 100vw x 100vh at scale 1, zooming out to scale 0.4) */}
          <div
            aria-hidden="true"
            class="sb-project-all-inner flex flex-row flex-nowrap items-center justify-center gap-[12px] will-change-transform bg-[#525252]"
          >
            {/* Column 1 */}
            <div class="sb-project-col-1 flex flex-col gap-[12px] shrink-0 w-[100vw] h-[calc(300vh+24px)] will-change-transform">
              <For each={[mosaic()[0], mosaic()[3], mosaic()[6]]}>
                {(src) => (
                  <div class="relative w-full h-[100vh] overflow-hidden bg-[#1b1b1b]">
                    <img src={src} alt="" loading="lazy" class="sb-mosaic-img w-full h-full object-cover" />
                  </div>
                )}
              </For>
            </div>

            {/* Column 2 (Center tile visible at scale 1) */}
            <div class="sb-project-col-2 flex flex-col gap-[12px] shrink-0 w-[100vw] h-[calc(300vh+24px)] will-change-transform">
              <For each={[mosaic()[1], mosaic()[4], mosaic()[7]]}>
                {(src) => (
                  <div class="relative w-full h-[100vh] overflow-hidden bg-[#1b1b1b]">
                    <img src={src} alt="" loading="lazy" class="sb-mosaic-img w-full h-full object-cover" />
                  </div>
                )}
              </For>
            </div>

            {/* Column 3 */}
            <div class="sb-project-col-3 flex flex-col gap-[12px] shrink-0 w-[100vw] h-[calc(300vh+24px)] will-change-transform">
              <For each={[mosaic()[2], mosaic()[5], mosaic()[8]]}>
                {(src) => (
                  <div class="relative w-full h-[100vh] overflow-hidden bg-[#1b1b1b]">
                    <img src={src} alt="" loading="lazy" class="sb-mosaic-img w-full h-full object-cover" />
                  </div>
                )}
              </For>
            </div>
          </div>

          {/* Foreground Headline + CTA anchored in upper-left zone (never overlaps bottom dock) */}
          <div class="pointer-events-none absolute inset-x-0 top-24 sm:top-28 z-10 px-6 sm:px-10 lg:px-12">
            <div class="sb-mosaic-text pointer-events-auto max-w-[90vw] sm:max-w-2xl will-change-transform">
              <h2 class="font-bold text-[clamp(1.5rem,3.3vw,3rem)] leading-[1.02] tracking-[-0.02em] text-white">
                Ini baru sebagian kecil dampak.
                <br />
                Jelajahi wilayah penyaluran
                <br />
                untuk melihat lebih banyak aksi.
              </h2>
              <button
                type="button"
                onClick={() => props.onDonateClick?.()}
                class="mt-6 inline-flex items-center gap-2.5 px-5 py-2.5 rounded bg-white/80 hover:bg-white text-[#141414] text-xs font-semibold tracking-[0.04em] transition-colors cursor-pointer"
              >
                <span>Lihat Semua & Donasi</span>
                <ArrowUpRight class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Bottom Transparency Dock (appears at bottom when mosaic is zoomed out, progress bar fills left -> right) */}
          <div class="sb-transparency-dock pointer-events-none absolute inset-x-0 bottom-0 z-20 px-6 sm:px-10 lg:px-12 pb-24 sm:pb-24 pt-12 bg-gradient-to-t from-black/90 via-black/50 to-transparent will-change-transform">
            <div class="max-w-[1440px] mx-auto tabular-nums">
              <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p
                    class="text-[13px] sm:text-[15px] font-bold uppercase tracking-[0.16em]"
                    style={{ color: accent() }}
                  >
                    TRANSPARANSI DANA PUBLIK
                  </p>
                  <div class="mt-1 text-3xl sm:text-4xl font-extrabold uppercase tracking-[-0.02em] text-white">
                    RP 148.500.000
                  </div>
                </div>
                <div class="flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.08em] text-white/80">
                  <span>TERSALURKAN <strong class="text-white">68%</strong> (RP 101,5 JT)</span>
                  <span class="text-white/40">|</span>
                  <span><strong class="text-white">412</strong> DONATUR TERKONFIRMASI</span>
                </div>
              </div>
              <div
                class="mt-4 h-[7px] w-full rounded-full bg-white/10 overflow-hidden"
                style={{
                  'background-image':
                    'repeating-linear-gradient(-45deg, rgba(255, 255, 255, 0.24) 0px, rgba(255, 255, 255, 0.24) 2px, transparent 2px, transparent 7px)',
                }}
              >
                <div class="sb-transparency-fill h-full w-[68%] rounded-full bg-[#a133ff] origin-left will-change-transform" />
              </div>
            </div>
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
