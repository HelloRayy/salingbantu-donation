import { createSignal, For, onCleanup, onMount } from 'solid-js'
import { EditorialFeatureCards } from './EditorialFeatureCards'

const TABS = [
  { id: 'sec-ringkasan', label: 'Semua' },
  { id: 'sec-medis', label: 'Alat Medis' },
  { id: 'sec-transparansi', label: 'Pompa Gambut' },
  { id: 'sec-dampak', label: 'Bibit & Satwa' },
] as const

type ViewMode = 'konversi' | 'realisasi'

const MODE_DATA: Record<
  ViewMode,
  {
    image: string
    alt: string
  }
> = {
  konversi: {
    image: '/assets/kalimantan/paket-medis.jpg',
    alt: 'Paket masker medis N95, oksigen portabel, dan obat ISPA siap salur di Kalimantan',
  },
  realisasi: {
    image: '/assets/kalimantan/paket-pompa.jpg',
    alt: 'Realisasi operasional pompa sekat bakar lahan gambut oleh regu lapangan di Kalimantan',
  },
}

const SWATCHES = [
  {
    label: 'Alat Medis & Oksigen',
    value: '40%',
    pct: 40,
    color: '#045d36',
    swatchBg: '#045d36',
    image: '/assets/kalimantan/paket-medis.jpg',
    alt: 'Paket alat medis dan oksigen untuk warga terdampak asap di Kalimantan',
  },
  {
    label: 'Pompa Sekat Gambut',
    value: '30%',
    pct: 30,
    color: '#0d8a50',
    swatchBg: '#0d8a50',
    image: '/assets/kalimantan/paket-pompa.jpg',
    alt: 'Peralatan pompa air portabel dan selang sekat bakar lahan gambut',
  },
  {
    label: 'Bibit Endemik & Satwa',
    value: '20%',
    pct: 20,
    color: '#5f7d18',
    swatchBg: '#ccf85e',
    image: '/assets/kalimantan/paket-bibit.jpg',
    alt: 'Bibit pohon endemik Kalimantan untuk pemulihan ekosistem pascakebakaran',
  },
  {
    label: 'Logistik Regu Lapangan',
    value: '10%',
    pct: 10,
    color: '#111111',
    swatchBg: '#111111',
    image: '/assets/kalimantan/paket-relawan.jpg',
    alt: 'Perlengkapan logistik dan keselamatan regu lapangan di Kalimantan',
  },
] as const

export function BmacClonedSections() {
  const [activeTab, setActiveTab] = createSignal(0)
  const [isStuck, setIsStuck] = createSignal(false)
  const [pillStyle, setPillStyle] = createSignal<{ width: string; transform: string }>({
    width: '0px',
    transform: 'translateX(0px)',
  })

  const [mode, setMode] = createSignal<ViewMode>('konversi')
  const [swapping, setSwapping] = createSignal(false)
  const [activeSwatch, setActiveSwatch] = createSignal(0)

  let stickySentinelRef: HTMLDivElement | undefined
  let tabListRef: HTMLDivElement | undefined
  const tabRefs: HTMLButtonElement[] = []
  let swapTimer: number | undefined
  let scrollLockTimer: number | undefined
  let isProgrammaticScroll = false

  const syncPill = (index: number) => {
    const btn = tabRefs[index]
    if (!btn) return
    setPillStyle({
      width: `${btn.offsetWidth}px`,
      transform: `translateX(${btn.offsetLeft}px)`,
    })
  }

  const scrollToSection = (index: number) => {
    const targetId = TABS[index]?.id
    if (!targetId || typeof window === 'undefined') return
    const el = document.getElementById(targetId)
    if (!el) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const headerOffset = window.innerWidth >= 640 ? 96 : 136
    const top = el.getBoundingClientRect().top + window.scrollY - headerOffset

    isProgrammaticScroll = true
    window.clearTimeout(scrollLockTimer)
    scrollLockTimer = window.setTimeout(() => {
      isProgrammaticScroll = false
    }, 650)

    window.scrollTo({
      top: Math.max(0, top),
      behavior: reduced ? 'auto' : 'smooth',
    })
  }

  const handleTabClick = (index: number) => {
    setActiveTab(index)
    syncPill(index)
    scrollToSection(index)
  }

  const handleTabKeyDown = (e: KeyboardEvent, index: number) => {
    let nextIndex: number | null = null
    if (e.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length
    else if (e.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length
    else if (e.key === 'Home') nextIndex = 0
    else if (e.key === 'End') nextIndex = TABS.length - 1

    if (nextIndex !== null) {
      e.preventDefault()
      setActiveTab(nextIndex)
      syncPill(nextIndex)
      tabRefs[nextIndex]?.focus()
      scrollToSection(nextIndex)
    }
  }

  const handleModeChange = (nextMode: ViewMode) => {
    if (nextMode === mode()) return
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      setMode(nextMode)
      return
    }

    setSwapping(true)
    window.clearTimeout(swapTimer)
    swapTimer = window.setTimeout(() => {
      setMode(nextMode)
      setSwapping(false)
    }, 90)
  }

  onMount(() => {
    if (typeof window === 'undefined') return
    const rafInit = window.requestAnimationFrame(() => syncPill(activeTab()))
    const ro = new ResizeObserver(() => syncPill(activeTab()))
    if (tabListRef) ro.observe(tabListRef)

    let scrollRaf = 0
    const updateOnScroll = () => {
      scrollRaf = 0

      if (stickySentinelRef) {
        const stickyThreshold = window.innerWidth >= 640 ? 20 : 68
        setIsStuck(stickySentinelRef.getBoundingClientRect().top <= stickyThreshold)
      }

      if (isProgrammaticScroll) return

      const triggerY = window.innerWidth >= 640 ? 220 : 190
      let nextIdx = 0
      for (let i = 0; i < TABS.length; i++) {
        const el = document.getElementById(TABS[i].id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= triggerY) {
          nextIdx = i
        }
      }

      if (nextIdx !== activeTab()) {
        setActiveTab(nextIdx)
        syncPill(nextIdx)
      }
    }

    const onScroll = () => {
      if (!scrollRaf) {
        scrollRaf = window.requestAnimationFrame(updateOnScroll)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    updateOnScroll()

    onCleanup(() => {
      window.cancelAnimationFrame(rafInit)
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf)
      window.clearTimeout(swapTimer)
      window.clearTimeout(scrollLockTimer)
      window.removeEventListener('scroll', onScroll)
      ro.disconnect()
    })
  })

  const currentMode = () => MODE_DATA[mode()]
  const currentSwatch = () => SWATCHES[activeSwatch()]

  return (
    <section
      id="bmac-cloned-sections"
      aria-labelledby="bmac-section-title"
      style={{ 'background-color': '#ffffff' }}
      class="relative z-20 w-full bg-white text-[#111111] py-12 sm:py-20 px-4 sm:px-8"
    >
      <div class="max-w-[70.5rem] mx-auto flex flex-col gap-6 sm:gap-8">
        {/* 1. Centered Display Title */}
        <div class="px-2 pt-8 pb-2 sm:px-6 sm:pt-10 sm:pb-2 flex flex-col items-center text-center">
          <h2
            id="bmac-section-title"
            class="m-0 font-bold text-[2rem] sm:text-[3rem] leading-[1.08] tracking-[-0.035em] text-[#111111] max-w-[18ch] text-balance"
          >
            Dari donasi uang jadi bantuan nyata di lapangan
          </h2>
        </div>

        {/* Sticky sentinel & Segmented Pill Tabs */}
        <div ref={stickySentinelRef} aria-hidden="true" class="h-0 w-full -mb-6 sm:-mb-8" />
        <div class="sticky top-[4.25rem] sm:top-[1.125rem] z-40 flex justify-center pointer-events-none py-1 max-w-full">
          <div class="relative max-w-full">
            <div
              ref={tabListRef}
              role="tablist"
              aria-label="Kategori wujud bantuan SalingBantu"
              class={`pointer-events-auto relative inline-flex items-center p-[0.3125rem] rounded-full max-w-full overflow-x-auto no-scrollbar transition-[background-color,box-shadow,backdrop-filter] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                isStuck()
                  ? 'bg-[#f6f4f2]/95 backdrop-blur-md shadow-[0_8px_24px_rgba(17,17,17,0.08)]'
                  : 'bg-[#f6f4f2]'
              }`}
            >
            <span
              aria-hidden="true"
              class="absolute top-[0.3125rem] bottom-[0.3125rem] left-0 rounded-full bg-[#111111] pointer-events-none z-0 transition-[transform,width] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
              style={pillStyle()}
            />
            <For each={TABS}>
              {(tab, idx) => (
                <button
                  ref={(el) => {
                    tabRefs[idx()] = el
                  }}
                  type="button"
                  role="tab"
                  tabIndex={activeTab() === idx() ? 0 : -1}
                  aria-selected={activeTab() === idx()}
                  onClick={() => handleTabClick(idx())}
                  onKeyDown={(e) => handleTabKeyDown(e, idx())}
                  class={`relative z-10 border-0 bg-transparent text-[0.875rem] font-semibold min-h-[44px] px-4 sm:px-[1.125rem] py-2 rounded-full whitespace-nowrap cursor-pointer transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2 motion-reduce:transition-none ${
                    activeTab() === idx()
                      ? 'text-white'
                      : 'text-[#4a4d4c] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#111111]'
                  }`}
                >
                  {tab.label}
                </button>
              )}
            </For>
            </div>
            <div
              aria-hidden="true"
              class="sm:hidden pointer-events-none absolute right-0 top-1 bottom-1 w-6 rounded-r-full bg-gradient-to-l from-[#f6f4f2] to-transparent z-20"
            />
          </div>
        </div>

        {/* 2. Layout: 2-Column Editorial Feature Split (Media Top + Toggle & Copy) */}
        <div id="sec-ringkasan" class="px-2 py-6 sm:px-6 sm:py-10">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12 items-start">
            {/* Column 1: Visual + Headline + Segmented Toggle + Body */}
            <div class="flex flex-col items-start">
              <div class="w-full min-h-[16.5rem] aspect-[4/3] rounded-[1.375rem] overflow-hidden relative bg-[#f6f4f2]">
                <img
                  src={currentMode().image}
                  alt={currentMode().alt}
                  loading="lazy"
                  class={`w-full h-full object-cover block transition-[opacity,transform] duration-[200ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                    swapping() ? 'opacity-40 scale-[1.015]' : 'opacity-100 scale-100'
                  }`}
                />
              </div>

              <h3 class="mt-7 sm:mt-8 mb-0 text-[1.75rem] sm:text-[2rem] font-bold leading-[1.1] tracking-[-0.03em] text-[#111111] text-balance">
                Setiap rupiah langsung
                <br />
                jadi paket darurat
              </h3>

              <div
                class="mt-4 inline-flex items-center p-1 rounded-full bg-[#f6f4f2] gap-0.5"
                role="group"
                aria-label="Pilih mode tampilan konversi"
              >
                <button
                  type="button"
                  aria-pressed={mode() === 'konversi'}
                  onClick={() => handleModeChange('konversi')}
                  class={`border-0 text-[0.875rem] font-semibold min-h-[44px] px-4 py-2 rounded-full cursor-pointer transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2 motion-reduce:transition-none ${
                    mode() === 'konversi'
                      ? 'bg-[#111111] text-white'
                      : 'bg-transparent text-[#595c5b] hover:text-[#111111]'
                  }`}
                >
                  Konversi Dana
                </button>
                <button
                  type="button"
                  aria-pressed={mode() === 'realisasi'}
                  onClick={() => handleModeChange('realisasi')}
                  class={`border-0 text-[0.875rem] font-semibold min-h-[44px] px-4 py-2 rounded-full cursor-pointer transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2 motion-reduce:transition-none ${
                    mode() === 'realisasi'
                      ? 'bg-[#111111] text-white'
                      : 'bg-transparent text-[#595c5b] hover:text-[#111111]'
                  }`}
                >
                  Realisasi
                </button>
              </div>

              <p class="mt-4 mb-0 text-[0.9375rem] sm:text-[1rem] leading-[1.6] text-[#4a4d4c] max-w-[42ch]">
                Lihat langsung bagaimana dana yang masuk dibelanjakan menjadi perlengkapan medis, pompa sekat gambut, dan kebutuhan regu pemadam di Kalimantan.
              </p>
            </div>

            {/* Column 2: Visual (with floating accent picker) + Headline + Body */}
            <div class="flex flex-col items-start">
              <div class="w-full min-h-[16.5rem] aspect-[4/3] rounded-[1.375rem] overflow-hidden relative bg-[#f6f4f2]">
                <img
                  src={currentSwatch().image}
                  alt={currentSwatch().alt}
                  loading="lazy"
                  class="w-full h-full object-cover block"
                />

                {/* Floating swatch pill with >= 44px tap targets */}
                <div
                  class="absolute top-3 sm:top-14 right-3 sm:right-4 bg-white rounded-full p-1 flex items-center shadow-[0_8px_24px_rgba(17,17,17,0.08)]"
                  role="group"
                  aria-label="Pilih fokus alokasi belanja"
                >
                  <For each={SWATCHES}>
                    {(sw, idx) => (
                      <button
                        type="button"
                        aria-pressed={activeSwatch() === idx()}
                        aria-label={`${sw.label} ${sw.value}`}
                        title={`${sw.label} (${sw.value})`}
                        onClick={() => setActiveSwatch(idx())}
                        class="w-11 h-11 rounded-full flex items-center justify-center cursor-pointer p-0 bg-transparent border-0 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2 motion-reduce:transition-none"
                      >
                        <span
                          aria-hidden="true"
                          class={`w-5 h-5 rounded-full border-2 transition-transform duration-150 motion-reduce:transition-none ${
                            activeSwatch() === idx()
                              ? 'border-[#111111] scale-[1.12]'
                              : 'border-transparent'
                          }`}
                          style={{ background: sw.swatchBg }}
                        />
                      </button>
                    )}
                  </For>
                </div>

                {/* Floating metric card */}
                <div
                  aria-live="polite"
                  class="absolute right-3 sm:right-6 bottom-3 sm:bottom-6 min-w-[8.75rem] sm:min-w-[10rem] max-w-[12.5rem] bg-white/[0.96] rounded-[1rem] p-3 sm:p-3.5 shadow-[0_10px_28px_rgba(17,17,17,0.08)] flex flex-col gap-1.5"
                >
                  <span class="text-[0.75rem] font-semibold text-[#595c5b] leading-tight">
                    {currentSwatch().label}
                  </span>
                  <span class="text-[1.375rem] font-bold tracking-[-0.03em] text-[#111111] tabular-nums leading-none">
                    {currentSwatch().value}
                  </span>
                  <div
                    role="progressbar"
                    aria-label={`Porsi belanja ${currentSwatch().label}`}
                    aria-valuenow={currentSwatch().pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    class="h-1.5 rounded-full bg-[#eceae6] overflow-hidden mt-0.5"
                  >
                    <div
                      class="h-full rounded-full transition-[width,background-color] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                      style={{
                        width: `${currentSwatch().pct}%`,
                        'background-color': currentSwatch().color,
                      }}
                    />
                  </div>
                </div>
              </div>

              <h3 class="mt-7 sm:mt-8 mb-0 text-[1.75rem] sm:text-[2rem] font-bold leading-[1.1] tracking-[-0.03em] text-[#111111] text-balance">
                Porsi belanja tiap
                <br />
                kategori bantuan
              </h3>

              <p class="mt-4 mb-0 text-[0.9375rem] sm:text-[1rem] leading-[1.6] text-[#4a4d4c] max-w-[42ch]">
                Dana tidak mengendap. Klik titik warna di atas untuk melihat porsi belanja alat medis, pompa gambut, hingga pemulihan pascakebakaran.
              </p>
            </div>
          </div>
        </div>

        {/* 3. Component: Editorial Feature Cards (4 Layout Types) */}
        <EditorialFeatureCards />
      </div>
    </section>
  )
}
