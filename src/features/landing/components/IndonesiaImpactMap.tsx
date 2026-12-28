import { For, createMemo, createSignal } from 'solid-js'
import indonesiaMap from '@svg-maps/indonesia'
import { ArrowUpRight } from 'lucide-solid'

export type IslandRegionId =
  | 'sumatra'
  | 'jawa'
  | 'kalimantan'
  | 'sulawesi'
  | 'bali-nusra'
  | 'maluku-papua'

interface IslandRegionData {
  id: IslandRegionId
  name: string
  provincesLabel: string
  donors: number
  amount: number
  highlight: string
  status: string
  pin: { x: number; y: number }
}

const ISLAND_REGIONS: IslandRegionData[] = [
  {
    id: 'sumatra',
    name: 'Sumatra',
    provincesLabel: 'Aceh, Sumut, Sumbar, Riau & sekitarnya',
    donors: 184,
    amount: 62_500_000,
    highlight: '400 paket sembako, air bersih & layanan medis darurat',
    status: 'Prioritas Tanggap Darurat',
    pin: { x: 122, y: 158 },
  },
  {
    id: 'jawa',
    name: 'Jawa',
    provincesLabel: 'Banten, DKI Jakarta, Jabar, Jateng, DIY, Jatim',
    donors: 142,
    amount: 46_200_000,
    highlight: 'Pos logistik utama & penggalangan solidaritas tercepat',
    status: 'Aktif · Terverifikasi',
    pin: { x: 248, y: 246 },
  },
  {
    id: 'kalimantan',
    name: 'Kalimantan',
    provincesLabel: 'Kalbar, Kalteng, Kalsel, Kaltim, Kaltara',
    donors: 38,
    amount: 16_800_000,
    highlight: '1.000 masker N95, ruang oksigen & dukungan relawan karhutla',
    status: 'Siaga Asap & Hutan',
    pin: { x: 324, y: 154 },
  },
  {
    id: 'sulawesi',
    name: 'Sulawesi',
    provincesLabel: 'Sulut, Gorontalo, Sulteng, Sulbar, Sulsel, Sultra',
    donors: 22,
    amount: 10_400_000,
    highlight: 'Bantuan hunian sementara & pemulihan akses air bersih',
    status: 'Aktif · Terverifikasi',
    pin: { x: 446, y: 185 },
  },
  {
    id: 'bali-nusra',
    name: 'Bali & Nusa Tenggara',
    provincesLabel: 'Bali, NTB, NTT',
    donors: 16,
    amount: 7_200_000,
    highlight: 'Distribusi air bersih & dukungan kebutuhan dasar warga',
    status: 'Aktif · Terverifikasi',
    pin: { x: 382, y: 266 },
  },
  {
    id: 'maluku-papua',
    name: 'Maluku & Papua',
    provincesLabel: 'Maluku, Maluku Utara, Papua, Papua Barat',
    donors: 10,
    amount: 5_400_000,
    highlight: 'Akses perlengkapan sekolah & layanan kesehatan wilayah timur',
    status: 'Aktif · Terverifikasi',
    pin: { x: 664, y: 204 },
  },
]

const PROVINCE_TO_REGION: Record<string, IslandRegionId> = {
  'id-ac': 'sumatra',
  'id-su': 'sumatra',
  'id-sb': 'sumatra',
  'id-ri': 'sumatra',
  'id-kr': 'sumatra',
  'id-ja': 'sumatra',
  'id-ss': 'sumatra',
  'id-bb': 'sumatra',
  'id-be': 'sumatra',
  'id-la': 'sumatra',
  'id-bt': 'jawa',
  'id-jk': 'jawa',
  'id-jb': 'jawa',
  'id-jt': 'jawa',
  'id-yo': 'jawa',
  'id-ji': 'jawa',
  'id-kb': 'kalimantan',
  'id-kt': 'kalimantan',
  'id-ks': 'kalimantan',
  'id-ki': 'kalimantan',
  'id-ku': 'kalimantan',
  'id-sa': 'sulawesi',
  'id-go': 'sulawesi',
  'id-st': 'sulawesi',
  'id-sr': 'sulawesi',
  'id-sn': 'sulawesi',
  'id-sg': 'sulawesi',
  'id-ba': 'bali-nusra',
  'id-nb': 'bali-nusra',
  'id-nt': 'bali-nusra',
  'id-mu': 'maluku-papua',
  'id-ma': 'maluku-papua',
  'id-pb': 'maluku-papua',
  'id-pa': 'maluku-papua',
}

interface SvgMapLocation {
  id: string
  name: string
  path: string
}

const MAP_DATA = indonesiaMap as unknown as {
  viewBox: string
  locations: SvgMapLocation[]
}

function formatRupiah(amount: number): string {
  return 'Rp ' + amount.toLocaleString('id-ID')
}

export interface IndonesiaImpactMapProps {
  onDonateClick?: () => void
}

/**
 * Light-mode minimalist globe stage focused on Indonesia.
 * Surrounding neighboring landmasses appear muted light grey while Indonesian islands
 * respond cleanly to hover/click with deep emerald (#045d36) and live pin markers.
 */
export function IndonesiaImpactMap(props: IndonesiaImpactMapProps) {
  const [selectedId, setSelectedId] = createSignal<IslandRegionId>('sumatra')
  const [hoveredId, setHoveredId] = createSignal<IslandRegionId | null>(null)
  const [hoveredProvince, setHoveredProvince] = createSignal<string | null>(null)

  const activeId = createMemo(() => hoveredId() ?? selectedId())
  const activeRegion = createMemo(
    () => ISLAND_REGIONS.find((r) => r.id === activeId()) ?? ISLAND_REGIONS[0],
  )

  return (
    <div class="relative w-full bg-white text-[#111111] pt-6 sm:pt-10 pb-16 sm:pb-24 px-5 sm:px-8 lg:px-12">
      <div class="max-w-[1440px] mx-auto">
        {/* Header */}
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end mb-7 sm:mb-9">
          <div class="lg:col-span-7">
            <span class="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#045d36]">
              Peta Sebaran Nusantara
            </span>
            <h2 class="mt-2 font-bold text-[clamp(1.85rem,3.8vw,3rem)] leading-[1.04] tracking-[-0.03em] text-[#111111]">
              Dukungan mengalir dari seluruh penjuru Indonesia.
            </h2>
          </div>
          <div class="lg:col-span-5 lg:text-right">
            <p class="text-[13.5px] sm:text-[14.5px] leading-[1.58] text-[#4a4d4c] max-w-md lg:ml-auto">
              Arahkan kursor atau klik pulau di Indonesia untuk melihat sebaran donatur dan penyaluran terverifikasi.
            </p>
          </div>
        </div>

        {/* Light-Mode Minimalist Globe Stage */}
        <div
          class="relative w-full rounded-[24px] overflow-hidden border border-black/[0.07] bg-[#f7f6f4] p-4 sm:p-7 lg:p-9"
          style={{
            background:
              'radial-gradient(62% 85% at 52% 48%, #ffffff 0%, #f6f5f2 62%, #eeece8 100%)',
          }}
          onMouseLeave={() => {
            setHoveredId(null)
            setHoveredProvince(null)
          }}
        >
          {/* Top Minimal Pill Indicator */}
          <div class="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-2">
            <div class="inline-flex items-center gap-2 rounded-full bg-white border border-black/[0.07] px-3.5 py-1.5 text-[12px] font-medium text-[#111111]">
              <span class="w-2 h-2 rounded-full bg-[#1fec81] shadow-[0_0_0_3px_rgba(31,236,129,0.22)]" />
              <span>
                {hoveredProvince()
                  ? `${hoveredProvince()} · ${activeRegion().name}`
                  : `Fokus Wilayah: ${activeRegion().name}`}
              </span>
            </div>
            <span class="text-[11px] font-medium uppercase tracking-[0.12em] text-[#767978]">
              Hover atau klik pulau
            </span>
          </div>

          {/* Minimalist Globe SVG (Extended viewBox for spherical horizon + muted neighbor silhouettes) */}
          <div class="relative z-10 w-full aspect-[960/420] max-h-[480px] flex items-center justify-center">
            <svg
              viewBox="-90 -60 973 435"
              role="img"
              aria-label="Globe minimalis fokus peta Indonesia"
              class="w-full h-full select-none"
            >
              <defs>
                {/* Spherical globe clip + subtle atmospheric sheen */}
                <clipPath id="sb-globe-clip">
                  <circle cx="396" cy="175" r="460" />
                </clipPath>
                <radialGradient id="sb-globe-sphere" cx="46%" cy="38%" r="58%">
                  <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95" />
                  <stop offset="72%" stop-color="#f5f4f0" stop-opacity="0.7" />
                  <stop offset="100%" stop-color="#e8e6e0" stop-opacity="0.95" />
                </radialGradient>
              </defs>

              {/* Globe Sphere Backdrop */}
              <circle
                cx="396"
                cy="175"
                r="460"
                fill="url(#sb-globe-sphere)"
                stroke="rgba(17,17,17,0.06)"
                stroke-width="1"
              />

              <g clip-path="url(#sb-globe-clip)">
                {/* Minimalist Curved Globe Graticule (Latitude & Longitude Hairlines) */}
                <g fill="none" stroke="rgba(17,17,17,0.055)" stroke-width="0.9">
                  {/* Equator (0 deg) subtle dashed */}
                  <path d="M -90 156 Q 396 142 883 156" stroke-dasharray="4 5" stroke="rgba(4,93,54,0.16)" />
                  {/* Curved parallels */}
                  <path d="M -90 65 Q 396 36 883 65" />
                  <path d="M -90 250 Q 396 268 883 250" />
                  <path d="M -90 338 Q 396 368 883 338" />
                  {/* Curved meridians */}
                  <path d="M 60 -60 Q 10 175 60 390" />
                  <path d="M 225 -60 Q 195 175 225 390" />
                  <path d="M 396 -60 L 396 390" />
                  <path d="M 568 -60 Q 598 175 568 390" />
                  <path d="M 732 -60 Q 782 175 732 390" />
                </g>

                {/* Muted Grey Neighboring Landmasses (Non-Indonesia: Malay Peninsula, Sabah/Sarawak, Philippines, PNG, N. Australia) */}
                <g fill="#e5e5e2" stroke="#ffffff" stroke-width="0.8" opacity="0.92">
                  {/* Malay Peninsula & Southern Thailand */}
                  <path d="M 118 -38 L 154 -38 L 166 12 L 182 54 L 194 94 L 188 122 L 172 128 L 155 104 L 142 66 L 128 24 Z" />
                  {/* Sabah & Sarawak (North Borneo) */}
                  <path d="M 284 114 L 315 104 L 352 72 L 386 48 L 414 58 L 408 82 L 380 94 L 348 112 L 308 126 Z" />
                  {/* Southern Philippines (Mindanao & Palawan hint) */}
                  <path d="M 454 -24 L 494 -12 L 516 24 L 496 58 L 462 52 L 444 22 Z" />
                  <path d="M 412 8 L 434 -18 L 442 -10 L 420 18 Z" />
                  {/* Papua New Guinea (East of Papua) */}
                  <path d="M 738 172 L 792 178 L 844 206 L 872 246 L 836 254 L 788 238 L 742 240 Z" />
                  {/* Northern Australia (Top End & Cape York) */}
                  <path d="M 398 372 Q 468 336 532 342 L 574 328 L 614 352 L 664 348 L 716 322 L 774 366 L 774 420 L 398 420 Z" />
                </g>

                {/* Indonesia Vector Provinces (Hero Focus) */}
                <g>
                  <For each={MAP_DATA.locations}>
                    {(loc) => {
                      const regionId = PROVINCE_TO_REGION[loc.id] ?? 'jawa'
                      const isActive = () => activeId() === regionId
                      return (
                        <path
                          d={loc.path}
                          fill={isActive() ? '#045d36' : '#c6ceca'}
                          stroke={isActive() ? '#ffffff' : '#f7f6f4'}
                          stroke-width={isActive() ? '1.05' : '0.65'}
                          class="cursor-pointer transition-[fill,stroke] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                          onMouseEnter={() => {
                            setHoveredId(regionId)
                            setHoveredProvince(loc.name)
                          }}
                          onClick={() => setSelectedId(regionId)}
                        />
                      )
                    }}
                  </For>
                </g>

                {/* Minimalist Radar Pins per Indonesian Island */}
                <g>
                  <For each={ISLAND_REGIONS}>
                    {(region) => {
                      const isActive = () => activeId() === region.id
                      return (
                        <g
                          transform={`translate(${region.pin.x}, ${region.pin.y})`}
                          class="cursor-pointer"
                          onMouseEnter={() => {
                            setHoveredId(region.id)
                            setHoveredProvince(null)
                          }}
                          onClick={() => setSelectedId(region.id)}
                        >
                          <circle
                            r={isActive() ? '14' : '8'}
                            fill={
                              isActive()
                                ? 'rgba(31, 236, 129, 0.24)'
                                : 'rgba(4, 93, 54, 0.10)'
                            }
                            stroke={isActive() ? '#045d36' : 'rgba(4, 93, 54, 0.35)'}
                            stroke-width={isActive() ? '1.3' : '0.8'}
                            class="transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                          />
                          <circle
                            r={isActive() ? '5' : '3.4'}
                            fill={isActive() ? '#1fec81' : '#045d36'}
                            stroke="#ffffff"
                            stroke-width="1.4"
                            class="transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                          />
                        </g>
                      )
                    }}
                  </For>
                </g>
              </g>
            </svg>
          </div>

          {/* Minimalist Floating Region Card (Light Style) */}
          <div class="relative z-20 mt-4 lg:mt-0 lg:absolute lg:left-7 lg:bottom-7 lg:w-[344px] rounded-[18px] bg-white/95 backdrop-blur-md text-[#111111] border border-black/[0.08] p-5 shadow-[0_12px_32px_rgba(17,17,17,0.08)]">
            <div class="flex items-center justify-between gap-2">
              <span class="inline-flex items-center gap-1.5 rounded-[6px] bg-[#ccf85e] px-2.5 py-1 text-[11px] font-semibold text-[#111111]">
                {activeRegion().status}
              </span>
              <span class="text-[11px] font-semibold text-[#045d36] tabular-nums">
                {activeRegion().donors} Donatur
              </span>
            </div>

            <div class="mt-3">
              <h3 class="text-[20px] font-bold tracking-[-0.025em] leading-tight text-[#111111]">
                {activeRegion().name}
              </h3>
              <p class="mt-0.5 text-[11.5px] text-[#767978] truncate">
                {activeRegion().provincesLabel}
              </p>
            </div>

            <div class="mt-3 pt-3 border-t border-black/[0.07] flex items-baseline justify-between gap-2 tabular-nums">
              <span class="text-[12px] text-[#767978]">Total Kontribusi</span>
              <span class="text-[18px] font-bold text-[#111111]">
                {formatRupiah(activeRegion().amount)}
              </span>
            </div>

            <p class="mt-2 text-[12px] leading-[1.5] text-[#4a4d4c]">
              {activeRegion().highlight}
            </p>

            <button
              type="button"
              onClick={() => props.onDonateClick?.()}
              class="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111111] hover:bg-[#262626] active:scale-[0.97] text-white text-[12.5px] font-semibold py-2.5 px-4 transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer"
            >
              <span>Bantu Wilayah {activeRegion().name}</span>
              <ArrowUpRight class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Island Quick-Select Pills */}
        <div class="mt-4 flex flex-wrap items-center gap-2">
          <For each={ISLAND_REGIONS}>
            {(region) => {
              const isActive = () => activeId() === region.id
              return (
                <button
                  type="button"
                  onMouseEnter={() => setHoveredId(region.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setSelectedId(region.id)}
                  class={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[12.5px] font-semibold transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] cursor-pointer ${
                    isActive()
                      ? 'bg-[#111111] text-white'
                      : 'bg-[#f6f4f2] text-[#4a4d4c] hover:bg-[#eae7e2] hover:text-[#111111]'
                  }`}
                >
                  <span
                    class="w-1.5 h-1.5 rounded-full"
                    style={{
                      background: isActive() ? '#1fec81' : '#045d36',
                    }}
                  />
                  <span>{region.name}</span>
                  <span
                    class={`text-[11px] tabular-nums ${
                      isActive() ? 'text-white/70' : 'text-[#767978]'
                    }`}
                  >
                    {region.donors}
                  </span>
                </button>
              )
            }}
          </For>
        </div>
      </div>
    </div>
  )
}
