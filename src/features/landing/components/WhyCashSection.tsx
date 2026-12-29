import { For, createSignal, onCleanup } from 'solid-js'
import { ArrowLeft, ArrowRight } from 'lucide-solid'

interface PillarItem {
  word: string
  title: string
  description: string
  stat: string
  caption: string
  shortLabel: string
  location: string
  image: string
}

const PILLARS: PillarItem[] = [
  {
    word: 'masker N95',
    title: 'Masker Medis N95 & Obat ISPA',
    description:
      'Uang dari Donatur dibelanjakan langsung menjadi Paket Bantuan Lapangan berupa masker medis N95, inhaler, dan obat ISPA bagi warga terdampak kabut asap.',
    stat: 'Rp 50rb',
    caption: 'Melindungi 10 warga di Titik Operasi dan tercatat di Kabar Lapangan',
    shortLabel: 'Masker N95 & obat ISPA',
    location: 'Palangka Raya · Titik Operasi',
    image: '/assets/powa/gallery-2.jpg',
  },
  {
    word: 'oksigen darurat',
    title: 'Tabung Oksigen & Pos Napas',
    description:
      'Dana disalurkan untuk pengisian ulang tabung oksigen medis serta alat bantu napas darurat bagi balita, lansia, dan regu pemadam di garis depan.',
    stat: 'Rp 150rb',
    caption: '1x pengisian tabung oksigen darurat di pos kesehatan lapangan',
    shortLabel: 'Tabung oksigen darurat',
    location: 'Ketapang · Titik Operasi',
    image: '/assets/powa/gallery-1.jpg',
  },
  {
    word: 'pompa gambut',
    title: 'Peralatan Pompa Sekat Gambut',
    description:
      'Setiap Penyaluran Dana membiayai selang tekanan tinggi dan bahan bakar pompa untuk membasahi lahan gambut kering agar titik api berhenti menyebar.',
    stat: 'Rp 350rb',
    caption: 'Dukungan operasional pompa pembasahan lahan gambut aktif',
    shortLabel: 'Pompa sekat gambut',
    location: 'Kubu Raya · Titik Operasi',
    image: '/assets/powa/gallery-4.jpg',
  },
  {
    word: 'bibit endemik',
    title: 'Bibit Endemik & Evakuasi Satwa',
    description:
      'Pascapemadaman, dana digunakan untuk pembibitan pohon endemik Kalimantan serta perlengkapan evakuasi satwa liar yang terjebak kabut asap.',
    stat: 'Rp 100rb',
    caption: 'Menanam 5 bibit pohon endemik dan pakan evakuasi satwa',
    shortLabel: 'Bibit & evakuasi satwa',
    location: 'Tanjung Puting · Titik Operasi',
    image: '/assets/powa/gallery-5.jpg',
  },
]

const STEP_STYLES = [
  { heightClass: 'lg:h-[46%]', bg: '#045d36' },
  { heightClass: 'lg:h-[76%]', bg: '#05341f' },
  { heightClass: 'lg:h-[100%]', bg: '#111412' },
]

export function WhyCashSection() {
  const [activeIdx, setActiveIdx] = createSignal(0)
  const [swapping, setSwapping] = createSignal(false)
  let swapTimer: number | undefined

  const current = () => PILLARS[activeIdx()]

  const otherIndices = () => [
    (activeIdx() + 1) % PILLARS.length,
    (activeIdx() + 2) % PILLARS.length,
    (activeIdx() + 3) % PILLARS.length,
  ]

  const switchTo = (nextIdx: number) => {
    if (nextIdx === activeIdx()) return
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      setActiveIdx(nextIdx)
      return
    }

    setSwapping(true)
    window.clearTimeout(swapTimer)
    swapTimer = window.setTimeout(() => {
      setActiveIdx(nextIdx)
      setSwapping(false)
    }, 110)
  }

  const handlePrev = () => switchTo((activeIdx() - 1 + PILLARS.length) % PILLARS.length)
  const handleNext = () => switchTo((activeIdx() + 1) % PILLARS.length)

  onCleanup(() => {
    if (swapTimer !== undefined) clearTimeout(swapTimer)
  })

  return (
    <section
      id="kenapa-donasi-uang"
      class="relative z-20 w-full bg-white text-[#111111] py-16 sm:py-24 px-5 sm:px-8 lg:px-12"
    >
      <div class="max-w-[1440px] mx-auto">
        {/* Header Row */}
        <div class="flex items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <p class="text-[13px] font-semibold tracking-[-0.01em] text-[#045d36]">
              Paket Bantuan Lapangan
            </p>
            <h2 class="mt-1.5 font-bold text-[clamp(1.85rem,3.6vw,2.75rem)] leading-[1.08] tracking-[-0.03em] text-[#111111]">
              Dari uang Anda, wujudkan{' '}
              <span class="text-[#045d36]">{current().word}</span>
            </h2>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Paket bantuan sebelumnya"
              class="w-10 h-10 rounded-full bg-[#f6f4f2] hover:bg-[#eae7e2] active:scale-[0.94] text-[#111111] flex items-center justify-center transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2"
            >
              <ArrowLeft class="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Paket bantuan berikutnya"
              class="w-10 h-10 rounded-full bg-[#f6f4f2] hover:bg-[#eae7e2] active:scale-[0.94] text-[#111111] flex items-center justify-center transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2"
            >
              <ArrowRight class="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Flush Architectural Stage */}
        <div class="grid grid-cols-1 lg:grid-cols-[1.58fr_1fr] gap-3 lg:gap-0 lg:h-[468px] items-end">
          {/* Left Active Card (aligned to exact 20px bottom baseline with right bars) */}
          <div class="bg-[#edf4f1] lg:h-[96%] rounded-[6px] lg:rounded-r-none p-4 sm:p-5 grid grid-cols-1 md:grid-cols-[0.76fr_1.24fr] gap-5">
            {/* Copy + Big Stat Column */}
            <div
              class={`flex flex-col justify-between py-1 px-1 transition-[opacity,filter,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                swapping() ? 'opacity-35 blur-[2px] translate-y-1' : 'opacity-100 blur-0 translate-y-0'
              }`}
            >
              <div>
                <h3 class="text-[14px] font-bold text-[#111111]">{current().title}</h3>
                <p class="mt-2.5 text-[13.5px] leading-[1.58] text-[#3d4743]">
                  {current().description}
                </p>
              </div>

              <div class="mt-8 md:mt-0">
                <p class="text-[40px] sm:text-[46px] font-bold leading-none tracking-[-0.03em] text-[#111111] tabular-nums">
                  {current().stat}
                </p>
                <p class="mt-2 text-[12.5px] font-semibold leading-[1.35] text-[#111111]">
                  {current().caption}
                </p>
              </div>
            </div>

            {/* Clean Photo Frame */}
            <div class="relative min-h-[260px] md:min-h-0 h-full rounded-[4px] overflow-hidden bg-[#111412]">
              <img
                src={current().image}
                alt={current().title}
                class={`w-full h-full object-cover transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                  swapping() ? 'opacity-65 scale-[0.985]' : 'opacity-100 scale-100'
                }`}
              />
              <div
                aria-hidden="true"
                class="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 via-black/25 to-transparent pointer-events-none"
              />
              <span class="absolute left-4 bottom-3.5 text-[12px] font-medium text-white/95">
                {current().location}
              </span>
            </div>
          </div>

          {/* Right Flush Stepped Bars (0px gap staircase: #045d36 -> #05341f -> #111412) */}
          <div class="grid grid-cols-3 gap-0 lg:h-full items-end">
            <For each={otherIndices()}>
              {(pillarIdx, slot) => {
                const item = () => PILLARS[pillarIdx]
                const style = STEP_STYLES[slot()]
                return (
                  <button
                    type="button"
                    onClick={() => switchTo(pillarIdx)}
                    style={{ background: style.bg }}
                    class={`group relative h-[156px] ${style.heightClass} w-full rounded-t-[4px] px-4 sm:px-5 pt-5 pb-5 sm:pb-6 text-left text-white flex flex-col justify-between cursor-pointer transition-[filter,transform] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)] hover:brightness-110 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-[-2px]`}
                  >
                    <span class="text-[26px] sm:text-[34px] font-bold leading-none tracking-[-0.03em] tabular-nums">
                      {item().stat}
                    </span>
                    <span class="text-[11.5px] sm:text-[12.5px] leading-[1.35] font-medium text-white/85">
                      {item().shortLabel}
                    </span>
                  </button>
                )
              }}
            </For>
          </div>
        </div>
      </div>
    </section>
  )
}
