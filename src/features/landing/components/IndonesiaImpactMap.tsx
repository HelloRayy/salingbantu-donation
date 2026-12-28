import { onCleanup, onMount } from 'solid-js'
import createGlobe, { type Arc, type Globe, type Marker } from 'cobe'

export interface IndonesiaImpactMapProps {
  onDonateClick?: () => void
}

const locationToAngles = (lat: number, lng: number): [number, number] => [
  Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2),
  (lat * Math.PI) / 180,
]

// Static camera locked dead-center onto Indonesia (116°E) and tilted up (-0.44 rad)
// so Sumatra -> Kalimantan -> Papua sit cleanly in the visible upper Half-Earth dome.
const [INDONESIA_PHI] = locationToAngles(-1.8, 116)
const INDONESIA_THETA = -0.44

// Target hub: Kalimantan
const KALIMANTAN_TARGET: [number, number] = [-1.4, 114.2]

interface DonationStream {
  id: string
  from: [number, number]
  speed: number
  phase: number
  color: [number, number, number]
}

const DONATION_STREAMS: DonationStream[] = [
  // Aceh & Sumatra Utara -> Kalimantan
  { id: 'sumut', from: [3.59, 98.67], speed: 0.42, phase: 0.0, color: [4 / 255, 93 / 255, 54 / 255] },
  // Sumatra Barat -> Kalimantan
  { id: 'sumbar', from: [-0.95, 100.35], speed: 0.48, phase: 0.35, color: [31 / 255, 236 / 255, 129 / 255] },
  // Jakarta / Jawa Barat -> Kalimantan
  { id: 'jakarta', from: [-6.2, 106.85], speed: 0.55, phase: 0.15, color: [4 / 255, 93 / 255, 54 / 255] },
  // Jawa Timur (Surabaya) -> Kalimantan
  { id: 'surabaya', from: [-7.25, 112.75], speed: 0.52, phase: 0.62, color: [31 / 255, 236 / 255, 129 / 255] },
  // Bali & Nusa Tenggara -> Kalimantan
  { id: 'bali', from: [-8.65, 115.22], speed: 0.46, phase: 0.82, color: [4 / 255, 93 / 255, 54 / 255] },
  // Sulawesi Selatan (Makassar) -> Kalimantan
  { id: 'makassar', from: [-5.14, 119.43], speed: 0.5, phase: 0.48, color: [31 / 255, 236 / 255, 129 / 255] },
  // Sulawesi Utara (Manado) -> Kalimantan
  { id: 'manado', from: [1.47, 124.84], speed: 0.44, phase: 0.25, color: [4 / 255, 93 / 255, 54 / 255] },
  // Maluku (Ambon) -> Kalimantan
  { id: 'maluku', from: [-3.69, 128.18], speed: 0.38, phase: 0.72, color: [31 / 255, 236 / 255, 129 / 255] },
  // Papua (Jayapura) -> Kalimantan
  { id: 'papua', from: [-2.53, 140.71], speed: 0.35, phase: 0.55, color: [4 / 255, 93 / 255, 54 / 255] },
]

const INDONESIA_MARKERS: Marker[] = [
  // Destination hub: Kalimantan
  {
    location: KALIMANTAN_TARGET,
    size: 0.068,
    color: [31 / 255, 236 / 255, 129 / 255],
    id: 'kalimantan-hub',
  },
  // Origin markers across Indonesia
  ...DONATION_STREAMS.map((s) => ({
    location: s.from,
    size: 0.028,
    color: [4 / 255, 93 / 255, 54 / 255] as [number, number, number],
    id: s.id,
  })),
]

function computeAnimatedArcs(elapsedSec: number): Arc[] {
  const beamLength = 0.42
  return DONATION_STREAMS.map((s) => {
    // Cycle 0..1.45 so each beam shoots in, arrives at Kalimantan, then pauses briefly
    const cycle = (elapsedSec * s.speed + s.phase) % 1.45
    const head = Math.min(1, cycle)
    const tail = Math.max(0, cycle - beamLength)
    const visible = tail < 1 && head > 0.01

    return {
      id: s.id,
      from: s.from,
      to: KALIMANTAN_TARGET,
      color: s.color,
      progress: visible ? ([tail, head] as [number, number]) : ([0, 0] as [number, number]),
    }
  })
}

/**
 * Magic UI-style minimalist light-mode Half-Earth WebGL Globe (COBE v2).
 * Static camera locked on Indonesia with live cyberthreat-style donation arcs
 * streaming from islands across Indonesia straight into Kalimantan.
 */
export function IndonesiaImpactMap(_props: IndonesiaImpactMapProps) {
  let canvasRef: HTMLCanvasElement | undefined
  let containerRef: HTMLDivElement | undefined

  onMount(() => {
    if (!canvasRef || !containerRef || typeof window === 'undefined') return

    let globe: Globe | undefined
    let rafId = 0
    const startTime = performance.now()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const staticArcs: Arc[] = DONATION_STREAMS.map((s) => ({
      id: s.id,
      from: s.from,
      to: KALIMANTAN_TARGET,
      color: s.color,
      progress: 1,
    }))

    const mountGlobe = () => {
      if (!canvasRef || !containerRef) return
      const size = Math.max(320, Math.round(containerRef.clientWidth))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      globe?.destroy()
      globe = createGlobe(canvasRef, {
        devicePixelRatio: dpr,
        width: size,
        height: size,
        phi: INDONESIA_PHI,
        theta: INDONESIA_THETA,
        dark: 0,
        diffuse: 0.45,
        mapSamples: 22000,
        mapBrightness: 1.25,
        baseColor: [1, 1, 1],
        markerColor: [4 / 255, 93 / 255, 54 / 255],
        glowColor: [0.97, 0.97, 0.96],
        arcColor: [4 / 255, 93 / 255, 54 / 255],
        arcWidth: 0.28,
        arcHeight: 0.16,
        scale: 1.08,
        opacity: 0.98,
        markers: INDONESIA_MARKERS,
        arcs: reducedMotion ? staticArcs : computeAnimatedArcs(0),
      })
    }

    mountGlobe()

    if (!reducedMotion) {
      const tick = (now: number) => {
        const elapsedSec = (now - startTime) / 1000
        if (globe) {
          globe.update({
            arcs: computeAnimatedArcs(elapsedSec),
          })
        }
        rafId = window.requestAnimationFrame(tick)
      }
      rafId = window.requestAnimationFrame(tick)
    }

    let resizeTimer: number | undefined
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(mountGlobe, 120)
    })
    ro.observe(containerRef)

    onCleanup(() => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(resizeTimer)
      ro.disconnect()
      globe?.destroy()
    })
  })

  return (
    <div class="relative w-full bg-white overflow-hidden pt-2 sm:pt-4">
      {/* Half-Earth Horizon Viewport (nearly fullwidth, crops lower half smoothly) */}
      <div class="relative mx-auto w-full max-w-[1440px] h-[280px] sm:h-[420px] lg:h-[520px] overflow-hidden flex items-start justify-center">
        <div
          ref={containerRef}
          class="relative w-[94vw] max-w-[1160px] aspect-square shrink-0 -mt-2 sm:-mt-4"
        >
          <canvas
            ref={canvasRef}
            aria-label="Half-Earth 3D Globe jaringan donasi menuju Kalimantan"
            class="w-full h-full block"
          />
        </div>

        {/* Soft bottom horizon melt into pure white Section 4 */}
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-32 bg-gradient-to-t from-white via-white/75 to-transparent"
        />
      </div>
    </div>
  )
}
