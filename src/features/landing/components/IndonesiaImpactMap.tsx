import { For, createMemo, createSignal } from 'solid-js'
import indonesiaMap from '@svg-maps/indonesia'
import { ArrowUpRight, MapPin } from 'lucide-solid'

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
              Arahkan kursor atau klik pulau mana saja pada peta untuk melihat sebaran donatur dan penyaluran terverifikasi.
            </p>
          </div>
        </div>

        {/* Interactive Radar Map Stage */}
        <div
          class="relative w-full rounded-[22px] overflow-hidden border border-black/[0.08] bg-[#0e1411] p-4 sm:p-7 lg:p-9"
          style={{
            background:
              'radial-gradient(50% 60% at 22% 35%, rgba(31, 236, 129, 0.10) 0%, rgba(14, 20, 17, 0) 70%), radial-gradient(45% 55% at 78% 65%, rgba(4, 93, 54, 0.16) 0%, rgba(14, 20, 17, 0) 72%), #0e1411',
          }}
          onMouseLeave={() => {
            setHoveredId(null)
            setHoveredProvince(null)
          }}
        >
          {/* Subtle Dot-Grid Matrix */}
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 opacity-[0.22]"
            style={{
              'background-image':
                'radial-gradient(rgba(255, 255, 255, 0.28) 1px, transparent 1px)',
              'background-size': '18px 18px',
            }}
          />

          {/* Top Live Legend */}
          <div class="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-4">
            <div class="inline-flex items-center gap-2 rounded-full bg-white/[0.06] border border-white/[0.09] px-3 py-1.5 text-[11.5px] font-medium text-white/85">
              <span class="w-2 h-2 rounded-full bg-[#1fec81] shadow-[0_0_0_3px_rgba(31,236,129,0.28)]" />
              <span>
                {hoveredProvince()
                  ? `Menyorot: ${hoveredProvince()} (${activeRegion().name})`
                  : `Wilayah Aktif: ${activeRegion().name}`}
              </span>
            </div>
            <span class="text-[11px] font-medium uppercase tracking-[0.12em] text-white/45">
              Hover atau klik pulau
            </span>
          </div>

          {/* SVG Map of Indonesia */}
          <div class="relative z-10 w-full aspect-[793/300] max-h-[440px] flex items-center justify-center">
            <svg
              viewBox={MAP_DATA.viewBox}
              role="img"
              aria-label="Peta interaktif sebaran donasi Indonesia"
              class="w-full h-full select-none overflow-visible"
            >
              {/* Province Paths grouped by Island Region */}
              <g>
                <For each={MAP_DATA.locations}>
                  {(loc) => {
                    const regionId = PROVINCE_TO_REGION[loc.id] ?? 'jawa'
                    const isActive = () => activeId() === regionId
                    return (
                      <path
                        d={loc.path}
                        fill={isActive() ? '#045d36' : '#1e2723'}
                        stroke={isActive() ? '#1fec81' : '#313d37'}
                        stroke-width={isActive() ? '1.1' : '0.6'}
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

              {/* Glowing Radar Pins per Island */}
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
                        {/* Outer radar ring */}
                        <circle
                          r={isActive() ? '15' : '9'}
                          fill={isActive() ? 'rgba(31, 236, 129, 0.16)' : 'rgba(31, 236, 129, 0.06)'}
                          stroke={isActive() ? '#1fec81' : 'rgba(31, 236, 129, 0.45)'}
                          stroke-width={isActive() ? '1.4' : '0.9'}
                          class="transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                        />
                        {/* Inner bright core */}
                        <circle
                          r={isActive() ? '5.2' : '3.6'}
                          fill={isActive() ? '#1fec81' : '#ffffff'}
                          class="transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                        />
                        {/* Subtle center dot when active */}
                        {isActive() && <circle r="2" fill="#0e1411" />}
                      </g>
                    )
                  }}
                </For>
              </g>
            </svg>
          </div>

          {/* Floating / Anchored Region Detail Card */}
          <div class="relative z-20 mt-5 lg:mt-0 lg:absolute lg:left-7 lg:bottom-7 lg:w-[360px] rounded-[18px] bg-white text-[#111111] border border-black/[0.08] p-5 shadow-[0_14px_34px_rgba(0,0,0,0.28)] transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]">
            <div class="flex items-center justify-between gap-2">
              <span class="inline-flex items-center gap-1.5 rounded-full bg-[#e9f6ef] px-2.5 py-1 text-[11px] font-semibold text-[#045d36]">
                <span class="w-1.5 h-1.5 rounded-full bg-[#1fec81]" />
                {activeRegion().status}
              </span>
              <MapPin class="w-4 h-4 text-[#045d36] shrink-0" />
            </div>

            <div class="mt-3">
              <h3 class="text-[20px] font-bold tracking-[-0.025em] leading-tight text-[#111111]">
                {activeRegion().name}
              </h3>
              <p class="mt-0.5 text-[11.5px] text-[#767978] truncate">
                {activeRegion().provincesLabel}
              </p>
            </div>

            <div class="mt-3.5 pt-3 border-t border-black/[0.07] grid grid-cols-2 gap-3 tabular-nums">
              <div>
                <p class="text-[11px] text-[#767978]">Total Kontribusi</p>
                <p class="text-[16px] font-bold text-[#111111] mt-0.5">
                  {formatRupiah(activeRegion().amount)}
                </p>
              </div>
              <div>
                <p class="text-[11px] text-[#767978]">Donatur Terverifikasi</p>
                <p class="text-[16px] font-bold text-[#045d36] mt-0.5">
                  {activeRegion().donors} Orang
                </p>
              </div>
            </div>

            <p class="mt-3 text-[12px] leading-[1.5] text-[#4a4d4c]">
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
