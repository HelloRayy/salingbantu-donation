import { For, Show, createSignal, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { X } from 'lucide-solid'
import { formatRupiah } from '~/lib/utils'

gsap.registerPlugin(ScrollTrigger)

export interface DisbursementItem {
  id: string
  date: string
  title: string
  description: string
  amount: number
  proofImageUrl: string
}

const DEFAULT_DISBURSEMENTS: DisbursementItem[] = [
  {
    id: 'd1',
    date: '22 Des 2026',
    title: 'Pengadaan 500 Masker N95 & Paket Medis',
    description: 'Distribusi tahap pertama untuk relawan dan warga di titik terdampak utama.',
    amount: 22_000_000,
    proofImageUrl: '/assets/powa/gallery-2.jpg',
  },
  {
    id: 'd2',
    date: '23 Des 2026',
    title: 'Tangki Air Bersih & Logistik Dapur Umum',
    description: 'Penyediaan pasokan air minum bersih dan kebutuhan pangan darurat harian.',
    amount: 18_000_000,
    proofImageUrl: '/assets/powa/gallery-3.jpg',
  },
  {
    id: 'd3',
    date: '24 Des 2026',
    title: 'Bantuan Tempat Singgah & Obat Darurat',
    description: 'Dukungan operasional tempat evakuasi sementara dan perlengkapan kesehatan.',
    amount: 10_000_000,
    proofImageUrl: '/assets/powa/gallery-6.jpg',
  },
]

export function CampaignTransparencySection(props: {
  extraCollected?: number
  extraDonors?: number
}) {
  const collectedAmount = () => 68_400_000 + (props.extraCollected ?? 0)
  const targetAmount = 100_000_000
  const disbursedAmount = DEFAULT_DISBURSEMENTS.reduce((sum, item) => sum + item.amount, 0)
  const remainingBalance = () => collectedAmount() - disbursedAmount
  const donorCount = () => 142 + (props.extraDonors ?? 0)
  const progress = () => Math.min(100, Math.round((collectedAmount() / targetAmount) * 100))

  const [activeProof, setActiveProof] = createSignal<DisbursementItem | null>(null)
  let sectionRef: HTMLElement | undefined

  onMount(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProof(null)
    }
    window.addEventListener('keydown', onKeyDown)

    if (sectionRef) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          sectionRef!.querySelectorAll('[data-transp-reveal]'),
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef,
              start: 'top 76%',
              once: true,
            },
          },
        )
      }, sectionRef)

      onCleanup(() => {
        window.removeEventListener('keydown', onKeyDown)
        ctx.revert()
      })
    } else {
      onCleanup(() => window.removeEventListener('keydown', onKeyDown))
    }
  })

  return (
    <section
      id="transparansi"
      ref={sectionRef}
      class="relative z-20 w-full bg-[#141414] text-white py-24 sm:py-32 px-5 sm:px-8 lg:px-12"
    >
      <div
        aria-hidden="true"
        class="sb-stone-grain absolute inset-0 pointer-events-none select-none opacity-45 mix-blend-overlay"
      />

      <div class="relative z-10 max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Sticky Column: Key Numbers & Progress */}
        <div class="lg:col-span-5 lg:sticky lg:top-28">
          <p
            data-transp-reveal
            class="text-[11px] font-bold uppercase tracking-[0.18em] text-[#d7aaff] opacity-0 will-change-transform"
          >
            Transparansi Kampanye
          </p>

          <div
            data-transp-reveal
            class="mt-4 flex items-baseline gap-3 tabular-nums opacity-0 will-change-transform"
          >
            <span class="font-extrabold italic text-[clamp(3.5rem,7vw,5.5rem)] leading-[0.82] tracking-[-0.03em] text-white">
              {progress()}%
            </span>
            <span class="text-xs uppercase tracking-[0.12em] text-white/60">
              dari target
            </span>
          </div>

          <div data-transp-reveal class="mt-5 opacity-0 will-change-transform">
            <div class="h-[2px] w-full bg-white/15">
              <div
                class="h-full bg-[var(--campaign-accent)] transition-[width] duration-300"
                style={{ width: `${progress()}%` }}
              />
            </div>
            <div class="mt-3 flex flex-wrap justify-between gap-2 text-sm tabular-nums">
              <strong class="font-bold text-white">{formatRupiah(collectedAmount())}</strong>
              <span class="text-white/55">Target {formatRupiah(targetAmount)}</span>
            </div>
          </div>

          <div
            data-transp-reveal
            class="mt-8 pt-6 border-t border-white/15 grid grid-cols-2 gap-6 tabular-nums opacity-0 will-change-transform"
          >
            <div>
              <p class="text-[11px] uppercase tracking-[0.12em] text-white/55">
                Sudah Disalurkan
              </p>
              <p class="mt-1.5 text-lg sm:text-xl font-bold text-white">
                {formatRupiah(disbursedAmount)}
              </p>
            </div>
            <div>
              <p class="text-[11px] uppercase tracking-[0.12em] text-white/55">
                Saldo Belum Disalurkan
              </p>
              <p class="mt-1.5 text-lg sm:text-xl font-bold text-[#d7aaff]">
                {formatRupiah(remainingBalance())}
              </p>
            </div>
          </div>

          <p
            data-transp-reveal
            class="mt-5 text-xs text-white/55 tabular-nums opacity-0 will-change-transform"
          >
            Tercatat dari <strong class="text-white">{donorCount()} donatur</strong> terkonfirmasi.
          </p>
        </div>

        {/* Right Flowing Column: Campaign Story & Disbursements */}
        <div class="lg:col-span-7 flex flex-col gap-12">
          <div data-transp-reveal class="opacity-0 will-change-transform">
            <h2 class="font-extrabold italic uppercase text-2xl sm:text-4xl leading-[0.9] tracking-[-0.02em] text-white">
              Cerita &amp; Alokasi Dana
            </h2>
            <p class="mt-4 text-sm sm:text-[15.5px] leading-[1.55] text-white/80">
              Setiap rupiah yang masuk dicatat otomatis dan dikelola oleh tim lapangan. Dana diprioritaskan untuk kebutuhan mendesak warga terdampak—mulai dari perlindungan kesehatan, air bersih, hingga dukungan logistik darurat—dan seluruh bukti penyaluran dibuka untuk publik.
            </p>
          </div>

          <div>
            <div
              data-transp-reveal
              class="flex items-center justify-between pb-3 border-b border-white/20 opacity-0 will-change-transform"
            >
              <h3 class="text-xs font-bold uppercase tracking-[0.16em] text-white/75">
                Riwayat Penyaluran Dana ({DEFAULT_DISBURSEMENTS.length})
              </h3>
              <span class="text-[11px] text-white/50">Real-time dari CMS</span>
            </div>

            <div class="divide-y divide-white/15">
              <For each={DEFAULT_DISBURSEMENTS}>
                {(item) => (
                  <article
                    data-transp-reveal
                    class="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 opacity-0 will-change-transform"
                  >
                    <div class="max-w-lg">
                      <span class="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#d7aaff]">
                        {item.date}
                      </span>
                      <h4 class="mt-1 text-base sm:text-lg font-bold leading-snug text-white">
                        {item.title}
                      </h4>
                      <p class="mt-1 text-xs sm:text-sm text-white/65 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div class="flex sm:flex-col items-baseline sm:items-end justify-between gap-2 shrink-0 tabular-nums">
                      <strong class="text-sm sm:text-base font-bold text-white">
                        {formatRupiah(item.amount)}
                      </strong>
                      <button
                        type="button"
                        onClick={() => setActiveProof(item)}
                        class="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#d7aaff] hover:text-white underline underline-offset-4 cursor-pointer transition-colors"
                      >
                        Lihat Bukti →
                      </button>
                    </div>
                  </article>
                )}
              </For>
            </div>
          </div>
        </div>
      </div>

      {/* Proof Image Lightbox Modal */}
      <Show when={activeProof()}>
        {(proof) => (
          <div
            role="dialog"
            aria-modal="true"
            class="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
            onClick={() => setActiveProof(null)}
          >
            <div
              class="relative w-full max-w-lg bg-[#181818] border border-white/15 text-white overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Tutup bukti penyaluran"
                onClick={() => setActiveProof(null)}
                class="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center cursor-pointer"
              >
                <X class="w-4 h-4" />
              </button>
              <div class="aspect-[4/3] w-full bg-black">
                <img
                  src={proof().proofImageUrl}
                  alt={proof().title}
                  class="w-full h-full object-cover"
                />
              </div>
              <div class="p-5">
                <span class="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#d7aaff]">
                  {proof().date} · {formatRupiah(proof().amount)}
                </span>
                <h4 class="mt-1 text-lg font-bold">{proof().title}</h4>
                <p class="mt-1.5 text-sm text-white/75">{proof().description}</p>
              </div>
            </div>
          </div>
        )}
      </Show>
    </section>
  )
}
