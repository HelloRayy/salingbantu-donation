import { onCleanup, onMount } from 'solid-js'
import createGlobe, { type Arc, type Globe, type Marker } from 'cobe'

export interface IndonesiaImpactMapProps {
  onDonateClick?: () => void
}

const locationToAngles = (lat: number, lng: number): [number, number] => [
  Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2),
  (lat * Math.PI) / 180,
]

// Static camera locked straight onto Indonesia (118°E, tilted so Nusantara sits clearly in the upper half-earth dome)
const [INDONESIA_PHI] = locationToAngles(-2.5, 118)
const INDONESIA_THETA = -0.22

const INDONESIA_MARKERS: Marker[] = [
  { location: [-0.95, 100.35], size: 0.085, id: 'sumatra' },
  { location: [-6.95, 110.42], size: 0.075, id: 'jawa' },
  { location: [-2.21, 113.92], size: 0.065, id: 'kalimantan' },
  { location: [-5.14, 119.43], size: 0.06, id: 'sulawesi' },
  { location: [-8.65, 115.22], size: 0.055, id: 'bali-nusra' },
  { location: [-2.53, 140.71], size: 0.06, id: 'papua' },
]

const INDONESIA_ARCS: Arc[] = [
  { from: [-6.95, 110.42], to: [-0.95, 100.35] },
  { from: [-6.95, 110.42], to: [-2.21, 113.92] },
  { from: [-6.95, 110.42], to: [-5.14, 119.43] },
  { from: [-5.14, 119.43], to: [-2.53, 140.71] },
]

/**
 * Magic UI-style minimalist light-mode Half-Earth WebGL Globe (COBE v2).
 * Nearly fullwidth, static (non-rotating), locked squarely on Indonesia.
 */
export function IndonesiaImpactMap(_props: IndonesiaImpactMapProps) {
  let canvasRef: HTMLCanvasElement | undefined
  let containerRef: HTMLDivElement | undefined

  onMount(() => {
    if (!canvasRef || !containerRef || typeof window === 'undefined') return

    let globe: Globe | undefined

    const mountGlobe = () => {
      if (!canvasRef || !containerRef) return
      const size = Math.max(320, Math.round(containerRef.clientWidth))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      globe?.destroy()
      globe = createGlobe(canvasRef, {
        devicePixelRatio: dpr,
        width: size * dpr,
        height: size * dpr,
        phi: INDONESIA_PHI,
        theta: INDONESIA_THETA,
        dark: 0,
        diffuse: 0.45,
        mapSamples: 22000,
        mapBrightness: 1.25,
        baseColor: [1, 1, 1],
        markerColor: [4 / 255, 93 / 255, 54 / 255],
        glowColor: [0.97, 0.97, 0.96],
        arcColor: [31 / 255, 236 / 255, 129 / 255],
        arcWidth: 0.55,
        arcHeight: 0.22,
        scale: 1.05,
        opacity: 0.96,
        markers: INDONESIA_MARKERS,
        arcs: INDONESIA_ARCS,
      })
    }

    mountGlobe()

    let resizeTimer: number | undefined
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(mountGlobe, 120)
    })
    ro.observe(containerRef)

    onCleanup(() => {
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
            aria-label="Half-Earth 3D Globe fokus Indonesia"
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
