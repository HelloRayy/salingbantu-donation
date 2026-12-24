import { For, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { OpenCampaignCard } from './OpenCampaignCard'

gsap.registerPlugin(ScrollTrigger)

const OPEN_CAMPAIGNS = [
  {
    slug: 'banjir-rob-pesisir-utara',
    title: 'Banjir Rob Pesisir Utara Semarang',
    imageUrl: '/assets/powa/gallery-1.jpg',
    collectedAmount: 37_000_000,
    targetAmount: 50_000_000,
    accentColor: '#a133ff',
  },
  {
    slug: 'pemulihan-longsor-lereng',
    title: 'Pemulihan Longsor & Hunian Darurat',
    imageUrl: '/assets/powa/gallery-4.jpg',
    collectedAmount: 20_500_000,
    targetAmount: 50_000_000,
    accentColor: '#a133ff',
  },
  {
    slug: 'akses-buku-dan-beasiswa',
    title: 'Akses Buku & Beasiswa Pelajar Daerah',
    imageUrl: '/assets/powa/gallery-5.jpg',
    collectedAmount: 44_000_000,
    targetAmount: 50_000_000,
    accentColor: '#a133ff',
  },
]

export function OpenCampaignsSection(props: { onSelectCampaign?: (slug: string) => void }) {
  let sectionRef: HTMLElement | undefined

  onMount(() => {
    if (!sectionRef) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef!.querySelectorAll('[data-campaign-reveal]'),
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef,
            start: 'top 78%',
            once: true,
          },
        },
      )
    }, sectionRef)

    onCleanup(() => ctx.revert())
  })

  return (
    <section
      id="donasi-lainnya"
      ref={sectionRef}
      class="relative z-20 w-full bg-[#f6f4f2] text-[#242424] py-24 sm:py-32 px-5 sm:px-8 lg:px-12 pb-36"
    >
      <div
        aria-hidden="true"
        class="sb-stone-grain absolute inset-0 pointer-events-none select-none opacity-65"
      />

      <div class="relative z-10 max-w-[1280px] mx-auto">
        {/* Centered top heading */}
        <div class="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
          <p
            data-campaign-reveal
            class="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--campaign-accent)] opacity-0 will-change-transform"
          >
            Kampanye Terbuka Lainnya
          </p>
          <h2
            data-campaign-reveal
            class="mt-3 font-extrabold italic uppercase text-[#242424] text-[max(2.25rem,32px)] sm:text-[min(5.2vw,4.5rem)] leading-[0.86] tracking-[-0.02em] opacity-0 will-change-transform"
          >
            Salurkan Donasi Lain Yang Terbuka
          </h2>
          <p
            data-campaign-reveal
            class="mt-4 text-sm sm:text-[15px] leading-[1.35] tracking-[-0.01em] text-[#404040] max-w-xl mx-auto opacity-0 will-change-transform"
          >
            Pilih kampanye aktif yang sedang membutuhkan dukungan dana cepat dan pantau progresnya secara terbuka.
          </p>
        </div>

        {/* Minimalist 3-column full-image campaign cards */}
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          <For each={OPEN_CAMPAIGNS}>
            {(item) => (
              <div data-campaign-reveal class="opacity-0 will-change-transform">
                <OpenCampaignCard
                  title={item.title}
                  imageUrl={item.imageUrl}
                  collectedAmount={item.collectedAmount}
                  targetAmount={item.targetAmount}
                  accentColor={item.accentColor}
                  onClick={() => props.onSelectCampaign?.(item.slug)}
                />
              </div>
            )}
          </For>
        </div>
      </div>
    </section>
  )
}
