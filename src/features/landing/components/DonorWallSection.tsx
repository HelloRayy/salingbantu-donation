import { createSignal, For, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export interface DonorWallSectionProps {
  onDonateClick?: () => void
}

interface DonorNote {
  name: string
  timeAgo: string
  msg: string
}

const LEFT_NOTES: readonly DonorNote[] = [
  {
    name: 'Raka Pratama',
    timeAgo: '2 menit yang lalu',
    msg: 'Semoga kabut asap cepat berlalu dan semua relawan selalu diberi kesehatan.',
  },
  {
    name: 'Hamba Allah',
    timeAgo: '7 menit yang lalu',
    msg: 'Titip masker N95 untuk anak-anak dan lansia di Palangka Raya. Tetap kuat Kalimantan.',
  },
  {
    name: 'Nadia Larasati',
    timeAgo: '14 menit yang lalu',
    msg: 'Sedikit dari kami, semoga membantu operasional pompa gambut hari ini.',
  },
  {
    name: 'Dimas Arya',
    timeAgo: '21 menit yang lalu',
    msg: 'Semoga hujan segera turun merata dan titik api cepat padam.',
  },
]

const RIGHT_NOTES: readonly DonorNote[] = [
  {
    name: 'Budi Kusuma',
    timeAgo: '4 menit yang lalu',
    msg: 'Terima kasih sudah transparan. Semoga hutan gambut segera pulih sepenuhnya.',
  },
  {
    name: 'Siti Rahma',
    timeAgo: '11 menit yang lalu',
    msg: 'Doa terbaik dari Bandung untuk warga terdampak dan tenaga medis di titik operasi.',
  },
  {
    name: 'Ayu Lestari',
    timeAgo: '18 menit yang lalu',
    msg: 'Ikut menjaga napas saudara kita di Kalimantan Tengah. Semangat tim lapangan.',
  },
  {
    name: 'Fajar Nugroho',
    timeAgo: '26 menit yang lalu',
    msg: 'Semoga seribu bibit endemik dapat segera ditanam pada tahap pemulihan.',
  },
]

function NoteCard(props: { note: DonorNote; offsetClass: string }) {
  return (
    <div
      tabIndex={0}
      class={`sb-wall-note bg-white border border-[rgba(17,17,17,0.08)] rounded-[1.125rem] px-[1.1875rem] pt-[1.125rem] pb-[1.1875rem] flex flex-col gap-3 focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2 ${props.offsetClass}`}
    >
      <div class="min-w-0">
        <span class="block text-[0.875rem] font-semibold tracking-[-0.012em] text-[#111111] truncate">
          {props.note.name}
        </span>
        <span class="block mt-0.5 text-[0.75rem] font-normal text-[#595c5b]">
          {props.note.timeAgo}
        </span>
      </div>
      <p class="m-0 text-[0.9375rem] leading-[1.5] text-[#111111]">
        {props.note.msg}
      </p>
    </div>
  )
}

export function DonorWallSection(props: DonorWallSectionProps) {
  let sectionRef: HTMLElement | undefined
  const [inView, setInView] = createSignal(false)

  const leftHalf = [...LEFT_NOTES, ...LEFT_NOTES]
  const rightHalf = [...RIGHT_NOTES, ...RIGHT_NOTES]

  onMount(() => {
    if (!sectionRef || typeof window === 'undefined') return

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setInView(entry.isIntersecting)
      },
      { rootMargin: '180px 0px' },
    )
    io.observe(sectionRef)

    const mm = gsap.matchMedia()

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.set('.sb-wall-center', {
        scale: 1.22,
        y: -48,
        transformOrigin: 'top center',
      })
      gsap.set('.sb-wall-reveal', { opacity: 0, y: 18 })
      gsap.set('.sb-wall-left-track', { opacity: 0, x: -48 })
      gsap.set('.sb-wall-right-track', { opacity: 0, x: 48 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef,
          start: 'top 72%',
          end: 'top top',
          scrub: 0.6,
          snap: {
            snapTo: (value) => (value > 0.22 ? 1 : 0),
            duration: { min: 0.28, max: 0.55 },
            delay: 0.06,
            ease: 'power2.out',
          },
        },
      })

      // 1. Center headline/ringkasan menyusut halus ke posisi normal begitu masuk viewport
      tl.to(
        '.sb-wall-center',
        {
          scale: 1,
          y: 0,
          duration: 0.55,
          ease: 'power2.out',
        },
        0,
      )

      // 2. Isi surat, kontrol jeda, dan CTA muncul berurutan
      tl.to(
        '.sb-wall-reveal',
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.05,
          ease: 'power2.out',
        },
        0.15,
      )

      // 3. Kolom kartu donatur kiri & kanan sudah mulai masuk sejak progress 0.25 agar tidak ada ruang kosong
      tl.to(
        '.sb-wall-left-track',
        {
          opacity: 1,
          x: 0,
          duration: 0.55,
          ease: 'power3.out',
        },
        0.25,
      )
      tl.to(
        '.sb-wall-right-track',
        {
          opacity: 1,
          x: 0,
          duration: 0.55,
          ease: 'power3.out',
        },
        0.25,
      )
    })

    onCleanup(() => {
      io.disconnect()
      mm.revert()
    })
  })

  return (
    <section
      ref={sectionRef}
      id="doa-donatur"
      aria-label="Doa dan dukungan donatur untuk Kalimantan"
      style={{ 'background-color': '#ffffff' }}
      class="relative z-20 w-full min-h-[100svh] bg-white text-[#111111] flex items-stretch"
    >
      <style>{`
        @keyframes sb-wall-up {
          from { transform: translateY(0); }
          to { transform: translateY(-50%); }
        }
        @keyframes sb-wall-down {
          from { transform: translateY(-50%); }
          to { transform: translateY(0); }
        }
        .sb-wall-col-up {
          animation: sb-wall-up 34s linear infinite;
        }
        .sb-wall-col-down {
          animation: sb-wall-down 38s linear infinite;
        }
        .sb-wall-paused .sb-wall-col-up,
        .sb-wall-paused .sb-wall-col-down {
          animation-play-state: paused;
        }
        @media (min-width: 1024px) and (hover: hover) and (pointer: fine) and (not (any-pointer: coarse)) {
          .sb-wall-note {
            opacity: 0.45;
            transition: opacity 160ms ease-out, border-color 160ms ease-out;
          }
          .sb-wall-note:is(:hover, :focus-visible) {
            opacity: 1;
            border-color: rgba(17, 17, 17, 0.18);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .sb-wall-col-up,
          .sb-wall-col-down {
            animation: none !important;
          }
        }
      `}</style>

      <div class={`sb-wall-root w-full min-h-[100svh] lg:h-[100svh] overflow-hidden grid grid-cols-1 lg:grid-cols-[minmax(17rem,21rem)_1fr_minmax(17rem,21rem)] gap-8 lg:gap-10 px-6 sm:px-10 lg:px-14 relative ${inView() ? '' : 'sb-wall-paused'}`}>
        {/* Subtle Inspicado Dot-Matrix Side Backdrop */}
        <div
          aria-hidden="true"
          class="hidden lg:block pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle, rgba(17, 17, 17, 0.085) 0.85px, transparent 1px) 0 0 / 16px 16px',
            'mask-image':
              'linear-gradient(90deg, #000, transparent 28%, transparent 72%, #000)',
            '-webkit-mask-image':
              'linear-gradient(90deg, #000, transparent 28%, transparent 72%, #000)',
          }}
        />
        {/* Left Vertical Marquee (desktop) */}
        <div
          aria-label="Doa donatur kiri"
          class="sb-wall-left-track hidden lg:block h-full overflow-hidden will-change-transform [mask-image:linear-gradient(180deg,transparent_0%,#000_13%,#000_87%,transparent_100%)] [-webkit-mask-image:linear-gradient(180deg,transparent_0%,#000_13%,#000_87%,transparent_100%)]"
        >
          <div class="sb-wall-col-up flex flex-col px-1.5 will-change-transform">
            <div class="grid gap-4 pb-4">
              <For each={leftHalf}>
                {(note, idx) => (
                  <NoteCard
                    note={note}
                    offsetClass={idx() % 2 === 1 ? 'translate-x-[5px]' : '-translate-x-[4px]'}
                  />
                )}
              </For>
            </div>
            <div class="grid gap-4 pb-4" aria-hidden="true">
              <For each={leftHalf}>
                {(note, idx) => (
                  <NoteCard
                    note={note}
                    offsetClass={idx() % 2 === 1 ? 'translate-x-[5px]' : '-translate-x-[4px]'}
                  />
                )}
              </For>
            </div>
          </div>
        </div>

        {/* Center Personal Letter */}
        <div class="sb-wall-center order-1 lg:order-2 flex flex-col justify-center py-12 lg:py-10 px-0 sm:px-4 max-w-[38rem] mx-auto w-full will-change-transform">
          <h2 class="m-0 mb-4 text-[2rem] sm:text-[2.625rem] font-bold leading-[1.08] tracking-[-0.035em] text-[#111111] text-balance">
            Suara &amp; doa untuk Kalimantan.
          </h2>

          <p class="m-0 pb-6 border-b border-[#ededed] text-[1.0625rem] sm:text-[1.1875rem] leading-[1.6] text-[#4a4d4c]">
            <strong class="text-[#111111] font-semibold mr-1">Ringkasan:</strong>
            Seluruh donasi melalui QRIS disalurkan sepenuhnya untuk pengadaan alat medis dan operasional pompa gambut di Kalimantan, tanpa potongan biaya administrasi.
          </p>

          <div class="mt-6 flex flex-col gap-4 text-[1.0625rem] sm:text-[1.1875rem] leading-[1.6] text-[#595c5b]">
            <p class="sb-wall-reveal m-0">
              <strong class="text-[#111111] font-semibold">Salam hangat,</strong>
            </p>
            <p class="sb-wall-reveal m-0">
              Kami membangun SalingBantu dengan satu tujuan sederhana: agar siapa pun dapat ikut membantu tanpa rasa ragu ke mana setiap dana disalurkan.
            </p>
            <p class="sb-wall-reveal m-0">
              Doa, pesan dukungan, dan kontribusi yang terus mengalir di samping ini menjadi alasan para relawan di lapangan tetap mampu bergerak setiap hari.
            </p>
            <p class="sb-wall-reveal m-0">
              <strong class="text-[#111111] font-semibold">
                Setiap rupiah kami jaga tetap terbuka dan dapat dipertanggungjawabkan.
              </strong>
            </p>
            <p class="sb-wall-reveal m-0">
              Terima kasih telah ikut menjaga napas saudara-saudara kita di Kalimantan.
            </p>
          </div>

          <div class="sb-wall-reveal mt-7 flex flex-wrap items-center justify-between gap-4">
            <div class="text-[0.9375rem] sm:text-[1rem] leading-[1.45] text-[#595c5b]">
              Hormat kami,
              <strong class="block text-[#111111] font-semibold">Tim SalingBantu</strong>
            </div>
            <button
              type="button"
              onClick={() => props.onDonateClick?.()}
              class="inline-flex items-center justify-center w-[216px] h-[46px] rounded-[56.25px] border-0 bg-[#ccf85e] text-[#111111] text-[13.1333px] font-bold uppercase leading-[1.1] tracking-[0.08em] cursor-pointer whitespace-nowrap transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#d9fc7e] [@media(hover:hover)_and_(pointer:fine)]:hover:scale-[1.04] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2 motion-reduce:transition-none"
            >
              DONASI SEKARANG
            </button>
          </div>
        </div>

        {/* Right Vertical Marquee (desktop) */}
        <div
          aria-label="Doa donatur kanan"
          class="sb-wall-right-track hidden lg:block lg:order-3 h-full overflow-hidden will-change-transform [mask-image:linear-gradient(180deg,transparent_0%,#000_13%,#000_87%,transparent_100%)] [-webkit-mask-image:linear-gradient(180deg,transparent_0%,#000_13%,#000_87%,transparent_100%)]"
        >
          <div class="sb-wall-col-down flex flex-col px-1.5 will-change-transform">
            <div class="grid gap-4 pb-4">
              <For each={rightHalf}>
                {(note, idx) => (
                  <NoteCard
                    note={note}
                    offsetClass={idx() % 2 === 1 ? 'translate-x-[5px]' : '-translate-x-[4px]'}
                  />
                )}
              </For>
            </div>
            <div class="grid gap-4 pb-4" aria-hidden="true">
              <For each={rightHalf}>
                {(note, idx) => (
                  <NoteCard
                    note={note}
                    offsetClass={idx() % 2 === 1 ? 'translate-x-[5px]' : '-translate-x-[4px]'}
                  />
                )}
              </For>
            </div>
          </div>
        </div>

        {/* Mobile Stacked Notes Preview */}
        <div class="order-2 lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-3.5 pb-12">
          <For each={LEFT_NOTES.slice(0, 4)}>
            {(note) => <NoteCard note={note} offsetClass="" />}
          </For>
        </div>
      </div>
    </section>
  )
}
