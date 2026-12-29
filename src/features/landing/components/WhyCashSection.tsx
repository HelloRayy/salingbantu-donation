import * as echarts from 'echarts'
import { createSignal, onCleanup, onMount } from 'solid-js'

interface AllocationSlice {
  id: string
  percent: number
  word: string
  shortLabel: string
  title: string
  stat: string
  caption: string
  location: string
  image: string
  color: string
}

const SLICES: AllocationSlice[] = [
  {
    id: 'medis',
    percent: 40,
    word: 'masker N95 & oksigen',
    shortLabel: 'Alat Medis & Oksigen',
    title: 'Masker Medis N95, Oksigen & Obat ISPA',
    stat: 'Rp 50rb',
    caption: 'Melindungi 10 warga dari kabut asap',
    location: 'Palangka Raya & Sampit · Titik Operasi',
    image: '/assets/kalimantan/paket-medis.jpg',
    color: '#045d36',
  },
  {
    id: 'pompa',
    percent: 30,
    word: 'pompa sekat gambut',
    shortLabel: 'Pompa Gambut',
    title: 'Peralatan Pompa & Pembasahan Gambut',
    stat: 'Rp 350rb',
    caption: 'Operasional pompa pembasahan gambut',
    location: 'Kubu Raya & Ketapang · Titik Operasi',
    image: '/assets/kalimantan/paket-pompa.jpg',
    color: '#0d8a50',
  },
  {
    id: 'bibit',
    percent: 20,
    word: 'bibit endemik & satwa',
    shortLabel: 'Bibit & Satwa',
    title: 'Bibit Pohon Endemik & Evakuasi Satwa',
    stat: 'Rp 100rb',
    caption: 'Menanam 5 bibit pohon endemik',
    location: 'Tanjung Puting & Banjarbaru · Titik Operasi',
    image: '/assets/kalimantan/paket-bibit.jpg',
    color: '#ccf85e',
  },
  {
    id: 'relawan',
    percent: 10,
    word: 'logistik regu lapangan',
    shortLabel: 'Regu Lapangan',
    title: 'APD Panas & Logistik Regu Pemadam',
    stat: 'Rp 150rb',
    caption: 'Logistik harian 1 relawan lapangan',
    location: '6 Titik Operasi · Kalimantan',
    image: '/assets/kalimantan/paket-relawan.jpg',
    color: '#111412',
  },
]

export function WhyCashSection() {
  const [activeIdx, setActiveIdx] = createSignal(0)
  const [swapping, setSwapping] = createSignal(false)

  let chartHost: HTMLDivElement | undefined
  let chartInstance: echarts.ECharts | undefined
  let swapTimer: ReturnType<typeof setTimeout> | undefined

  const current = () => SLICES[activeIdx()]

  const selectSlice = (nextIdx: number) => {
    if (nextIdx === activeIdx()) return

    if (chartInstance) {
      chartInstance.dispatchAction({ type: 'downplay', seriesIndex: 0 })
      chartInstance.dispatchAction({ type: 'highlight', seriesIndex: 0, dataIndex: nextIdx })
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      setActiveIdx(nextIdx)
      return
    }

    setSwapping(true)
    if (swapTimer !== undefined) clearTimeout(swapTimer)
    swapTimer = setTimeout(() => {
      setActiveIdx(nextIdx)
      setSwapping(false)
    }, 95)
  }

  onMount(() => {
    if (!chartHost) return

    chartInstance = echarts.init(chartHost)
    chartInstance.setOption({
      series: [
        {
          name: 'Paket Bantuan Lapangan',
          type: 'pie',
          radius: ['58%', '92%'],
          center: ['50%', '58%'],
          startAngle: 180,
          endAngle: 0,
          padAngle: 4,
          itemStyle: {
            borderRadius: 8,
          },
          label: { show: false },
          labelLine: { show: false },
          emphasis: {
            scale: true,
            scaleSize: 6,
            itemStyle: {
              shadowBlur: 14,
              shadowColor: 'rgba(17, 17, 17, 0.14)',
            },
          },
          data: SLICES.map((s) => ({
            value: s.percent,
            name: s.shortLabel,
            itemStyle: { color: s.color },
          })),
        },
      ],
    })

    chartInstance.on('mouseover', (params) => {
      if (typeof params.dataIndex === 'number') selectSlice(params.dataIndex)
    })
    chartInstance.on('click', (params) => {
      if (typeof params.dataIndex === 'number') selectSlice(params.dataIndex)
    })

    const initTimer = setTimeout(() => {
      chartInstance?.dispatchAction({ type: 'highlight', seriesIndex: 0, dataIndex: 0 })
    }, 150)

    const onResize = () => chartInstance?.resize()
    window.addEventListener('resize', onResize)

    onCleanup(() => {
      clearTimeout(initTimer)
      window.removeEventListener('resize', onResize)
      chartInstance?.dispose()
      chartInstance = undefined
    })
  })

  onCleanup(() => {
    if (swapTimer !== undefined) clearTimeout(swapTimer)
  })

  return (
    <section
      id="paket-bantuan"
      class="relative z-20 w-full bg-[#faf9f7] text-[#111111] py-14 sm:py-20 px-4 sm:px-8"
    >
      <div class="max-w-[1128px] mx-auto bg-white border border-black/[0.08] rounded-[28px] px-5 sm:px-10 lg:px-14 py-10 sm:py-14 text-center">
        <p class="text-[11px] font-bold tracking-[0.14em] uppercase text-[#045d36]">
          Paket Bantuan Lapangan
        </p>

        <h2 class="mt-2.5 mx-auto max-w-[18ch] font-bold text-[clamp(1.9rem,3.6vw,2.75rem)] leading-[1.06] tracking-[-0.03em] text-[#111111] text-balance">
          Dari uang Anda, wujudkan{' '}
          <span class="text-[#045d36]">{current().word}</span>
        </h2>

        <p class="mt-3 mx-auto max-w-[52ch] text-[14.5px] sm:text-[15.5px] leading-[1.55] text-[#5c5c5c]">
          Arahkan kursor atau ketuk lengkungan diagram untuk melihat wujud pembelanjaan dana di Titik Operasi Kalimantan.
        </p>

        {/* Semi-Circle Arch Meter (ECharts) */}
        <div class="relative max-w-[440px] h-[190px] sm:h-[205px] mx-auto mt-3 overflow-hidden">
          <div ref={chartHost} class="w-full h-[305px] sm:h-[325px]" />
          <div class="pointer-events-none absolute inset-x-0 bottom-2.5 text-center">
            <span class="block text-[36px] sm:text-[42px] font-bold leading-none tracking-[-0.04em] text-[#111111] tabular-nums">
              {current().percent}%
            </span>
            <span class="mt-1 block text-[12px] font-semibold text-[#045d36]">
              {current().shortLabel}
            </span>
          </div>
        </div>

        {/* Centered Photo Showcase + Floating Chips */}
        <div class="relative max-w-[740px] mx-auto mt-4">
          <div class="relative h-[260px] sm:h-[320px] rounded-[20px] overflow-hidden bg-[#111412] border border-black/[0.08]">
            <img
              src={current().image}
              alt={current().title}
              class={`w-full h-full object-cover transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                swapping() ? 'opacity-60 scale-[0.985]' : 'opacity-100 scale-100'
              }`}
            />
            <div
              aria-hidden="true"
              class="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none"
            />
            <div
              class={`absolute inset-x-5 sm:inset-x-6 bottom-5 text-left text-white transition-[opacity,transform] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                swapping() ? 'opacity-35 translate-y-1' : 'opacity-100 translate-y-0'
              }`}
            >
              <span class="block text-[10.5px] font-bold tracking-[0.06em] uppercase text-[#ccf85e]">
                {current().location}
              </span>
              <h3 class="mt-1 text-[17px] sm:text-[20px] font-bold leading-tight tracking-[-0.02em]">
                {current().title}
              </h3>
            </div>
          </div>

          {/* Left Floating Impact Chip */}
          <div
            class={`mt-3 md:mt-0 md:absolute md:-left-7 md:top-6 md:max-w-[200px] bg-white border border-black/[0.08] rounded-[14px] px-4 py-3 text-left shadow-[0_12px_26px_-8px_rgba(17,17,17,0.14)] transition-[opacity,transform] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)] ${
              swapping() ? 'opacity-40 translate-y-1' : 'opacity-100 translate-y-0'
            }`}
          >
            <div class="text-[10.5px] font-semibold text-[#045d36]">Dampak Langsung</div>
            <div class="mt-0.5 text-[20px] font-bold tracking-[-0.02em] text-[#111111] tabular-nums">
              {current().stat}
            </div>
            <div class="mt-0.5 text-[11px] leading-[1.35] text-[#5c5c5c]">
              {current().caption}
            </div>
          </div>

          {/* Right Floating Transparency Chip */}
          <div class="mt-2.5 md:mt-0 md:absolute md:-right-7 md:bottom-7 md:max-w-[215px] bg-white border border-black/[0.08] rounded-[14px] px-4 py-3 text-left shadow-[0_12px_26px_-8px_rgba(17,17,17,0.14)]">
            <div class="text-[10.5px] font-semibold text-[#045d36]">Transparansi</div>
            <div class="mt-0.5 text-[20px] font-bold tracking-[-0.02em] text-[#111111] tabular-nums">
              0% Potongan
            </div>
            <div class="mt-0.5 text-[11px] leading-[1.35] text-[#5c5c5c]">
              100% masuk Penyaluran Dana &amp; Kabar Lapangan
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
