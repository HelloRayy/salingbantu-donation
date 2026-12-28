import { For, createMemo, createSignal } from 'solid-js'
import indonesiaMap from '@svg-maps/indonesia'

export type IslandRegionId =
  | 'sumatra'
  | 'jawa'
  | 'kalimantan'
  | 'sulawesi'
  | 'bali-nusra'
  | 'maluku-papua'

const ISLAND_PINS: { id: IslandRegionId; x: number; y: number }[] = [
  { id: 'sumatra', x: 122, y: 158 },
  { id: 'jawa', x: 248, y: 246 },
  { id: 'kalimantan', x: 324, y: 154 },
  { id: 'sulawesi', x: 446, y: 185 },
  { id: 'bali-nusra', x: 382, y: 266 },
  { id: 'maluku-papua', x: 664, y: 204 },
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

export interface IndonesiaImpactMapProps {
  onDonateClick?: () => void
}

/**
 * Pure minimalist light-mode circular globe focused on Indonesia.
 * No container boxes, no extra UI chrome — just the interactive sphere on #ffffff.
 */
export function IndonesiaImpactMap(_props: IndonesiaImpactMapProps) {
  const [selectedId, setSelectedId] = createSignal<IslandRegionId | null>(null)
  const [hoveredId, setHoveredId] = createSignal<IslandRegionId | null>(null)

  const activeId = createMemo(() => hoveredId() ?? selectedId())

  return (
    <div class="relative w-full bg-white py-8 sm:py-14 px-4 sm:px-8 flex flex-col items-center justify-center overflow-hidden">
      {/* Pure Circular Globe (No Card / Container) */}
      <div
        class="relative w-full max-w-[680px] aspect-square flex items-center justify-center"
        onMouseLeave={() => setHoveredId(null)}
      >
        <svg
          viewBox="-44 -264 880 880"
          role="img"
          aria-label="Globe minimalis fokus Indonesia"
          class="w-full h-full select-none"
        >
          <defs>
            <clipPath id="sb-pure-globe-clip">
              <circle cx="396" cy="176" r="420" />
            </clipPath>

            {/* Soft 3D spherical lighting for light-mode globe */}
            <radialGradient id="sb-pure-globe-fill" cx="38%" cy="32%" r="68%">
              <stop offset="0%" stop-color="#ffffff" />
              <stop offset="58%" stop-color="#f7f6f3" />
              <stop offset="88%" stop-color="#eceae4" />
              <stop offset="100%" stop-color="#e2dfd8" />
            </radialGradient>

            {/* Subtle inner sphere rim shadow */}
            <radialGradient id="sb-pure-globe-rim" cx="50%" cy="50%" r="50%">
              <stop offset="86%" stop-color="#000000" stop-opacity="0" />
              <stop offset="100%" stop-color="#000000" stop-opacity="0.06" />
            </radialGradient>
          </defs>

          {/* Soft floor shadow beneath the sphere */}
          <ellipse cx="396" cy="604" rx="260" ry="18" fill="rgba(17,17,17,0.06)" />

          {/* Main Sphere */}
          <circle
            cx="396"
            cy="176"
            r="420"
            fill="url(#sb-pure-globe-fill)"
            stroke="rgba(17,17,17,0.08)"
            stroke-width="1.2"
          />

          <g clip-path="url(#sb-pure-globe-clip)">
            {/* Spherical Latitude & Longitude Graticule */}
            <g fill="none" stroke="rgba(17,17,17,0.055)" stroke-width="1">
              {/* Latitude arcs */}
              <path d="M -24 -70 Q 396 -140 816 -70" />
              <path d="M -24 45 Q 396 4 816 45" />
              <path
                d="M -24 162 Q 396 154 816 162"
                stroke-dasharray="5 6"
                stroke="rgba(4,93,54,0.16)"
              />
              <path d="M -24 282 Q 396 312 816 282" />
              <path d="M -24 405 Q 396 462 816 405" />

              {/* Longitude arcs */}
              <path d="M 396 -244 Q 100 176 396 596" />
              <path d="M 396 -244 Q 245 176 396 596" />
              <path d="M 396 -244 L 396 596" />
              <path d="M 396 -244 Q 547 176 396 596" />
              <path d="M 396 -244 Q 692 176 396 596" />
            </g>

            {/* Non-Indonesia Landmasses in Muted Light Grey */}
            <g fill="#e3e2de" stroke="#f7f6f3" stroke-width="0.9">
              {/* Mainland SE Asia / Thailand / Vietnam / Malay Peninsula */}
              <path d="M -10 -220 L 240 -220 L 295 -120 L 250 -40 L 185 -10 L 178 48 L 194 98 L 186 126 L 168 128 L 148 92 L 132 34 L 96 -20 L 42 -54 L -10 -78 Z" />
              {/* Sabah & Sarawak (North Borneo) */}
              <path d="M 284 114 L 315 104 L 352 72 L 386 48 L 414 58 L 408 82 L 380 94 L 348 112 L 308 126 Z" />
              {/* Philippines Archipelago */}
              <path d="M 432 -145 L 478 -130 L 496 -62 L 468 -30 L 434 -52 L 420 -98 Z" />
              <path d="M 454 -20 L 498 -8 L 516 26 L 494 60 L 460 54 L 444 20 Z" />
              <path d="M 412 10 L 434 -18 L 442 -10 L 420 18 Z" />
              {/* Papua New Guinea */}
              <path d="M 738 172 L 792 178 L 844 206 L 872 246 L 836 254 L 788 238 L 742 240 Z" />
              {/* Australia */}
              <path d="M 340 410 Q 430 336 530 340 L 574 326 L 616 352 L 664 346 L 718 320 L 796 384 L 826 510 L 720 605 L 430 605 L 316 512 Z" />
            </g>

            {/* Indonesia Vector Provinces (Interactive Focus) */}
            <g>
              <For each={MAP_DATA.locations}>
                {(loc) => {
                  const regionId = PROVINCE_TO_REGION[loc.id] ?? 'jawa'
                  const isActive = () => activeId() === regionId
                  return (
                    <path
                      d={loc.path}
                      fill={isActive() ? '#045d36' : '#c4ccc8'}
                      stroke={isActive() ? '#ffffff' : '#f7f6f3'}
                      stroke-width={isActive() ? '1.1' : '0.65'}
                      class="cursor-pointer transition-[fill,stroke] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                      onMouseEnter={() => setHoveredId(regionId)}
                      onClick={() =>
                        setSelectedId((prev) => (prev === regionId ? null : regionId))
                      }
                    />
                  )
                }}
              </For>
            </g>

            {/* Minimalist Island Pins */}
            <g>
              <For each={ISLAND_PINS}>
                {(pin) => {
                  const isActive = () => activeId() === pin.id
                  return (
                    <g
                      transform={`translate(${pin.x}, ${pin.y})`}
                      class="cursor-pointer"
                      onMouseEnter={() => setHoveredId(pin.id)}
                      onClick={() =>
                        setSelectedId((prev) => (prev === pin.id ? null : pin.id))
                      }
                    >
                      <circle
                        r={isActive() ? '15' : '8'}
                        fill={
                          isActive()
                            ? 'rgba(31, 236, 129, 0.26)'
                            : 'rgba(4, 93, 54, 0.10)'
                        }
                        stroke={isActive() ? '#045d36' : 'rgba(4, 93, 54, 0.35)'}
                        stroke-width={isActive() ? '1.3' : '0.8'}
                        class="transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                      />
                      <circle
                        r={isActive() ? '5.2' : '3.4'}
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

            {/* Inner rim shading for true 3D sphere depth */}
            <circle cx="396" cy="176" r="420" fill="url(#sb-pure-globe-rim)" pointer-events="none" />
          </g>
        </svg>
      </div>
    </div>
  )
}
