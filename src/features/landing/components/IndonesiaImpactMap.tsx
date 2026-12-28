import { createSignal, onCleanup, onMount } from 'solid-js'
import createGlobe, { type Arc, type Globe, type Marker } from 'cobe'
import { Minus, Plus, RotateCcw } from 'lucide-solid'

export interface IndonesiaImpactMapProps {
  onDonateClick?: () => void
}

const locationToAngles = (lat: number, lng: number): [number, number] => [
  Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2),
  (lat * Math.PI) / 180,
]

const [DEFAULT_PHI] = locationToAngles(-2.0, 117)
const DEFAULT_THETA = 0.22
const DEFAULT_SCALE = 1.55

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
  { id: 'sumut', from: [3.59, 98.67], speed: 0.42, phase: 0.0, color: [4 / 255, 93 / 255, 54 / 255] },
  { id: 'sumbar', from: [-0.95, 100.35], speed: 0.48, phase: 0.35, color: [31 / 255, 236 / 255, 129 / 255] },
  { id: 'jakarta', from: [-6.2, 106.85], speed: 0.55, phase: 0.15, color: [4 / 255, 93 / 255, 54 / 255] },
  { id: 'surabaya', from: [-7.25, 112.75], speed: 0.52, phase: 0.62, color: [31 / 255, 236 / 255, 129 / 255] },
  { id: 'bali', from: [-8.65, 115.22], speed: 0.46, phase: 0.82, color: [4 / 255, 93 / 255, 54 / 255] },
  { id: 'makassar', from: [-5.14, 119.43], speed: 0.5, phase: 0.48, color: [31 / 255, 236 / 255, 129 / 255] },
  { id: 'manado', from: [1.47, 124.84], speed: 0.44, phase: 0.25, color: [4 / 255, 93 / 255, 54 / 255] },
  { id: 'maluku', from: [-3.69, 128.18], speed: 0.38, phase: 0.72, color: [31 / 255, 236 / 255, 129 / 255] },
  { id: 'papua', from: [-2.53, 140.71], speed: 0.35, phase: 0.55, color: [4 / 255, 93 / 255, 54 / 255] },
]

const INDONESIA_MARKERS: Marker[] = [
  {
    location: KALIMANTAN_TARGET,
    size: 0.065,
    color: [31 / 255, 236 / 255, 129 / 255],
    id: 'kalimantan-hub',
  },
  ...DONATION_STREAMS.map((s) => ({
    location: s.from,
    size: 0.026,
    color: [4 / 255, 93 / 255, 54 / 255] as [number, number, number],
    id: s.id,
  })),
]

function computeAnimatedArcs(elapsedSec: number): Arc[] {
  const beamLength = 0.42
  return DONATION_STREAMS.map((s) => {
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
 * Interactive Light-Mode 3D WebGL Globe (COBE v2).
 * Drag to rotate (phi/theta), zoom in/out with controls, and watch thin
 * cyberthreat-style donation arcs stream into Kalimantan.
 */
export function IndonesiaImpactMap(_props: IndonesiaImpactMapProps) {
  let canvasRef: HTMLCanvasElement | undefined
  let containerRef: HTMLDivElement | undefined

  const [phi, setPhi] = createSignal(DEFAULT_PHI)
  const [theta, setTheta] = createSignal(DEFAULT_THETA)
  const [scale, setScale] = createSignal(DEFAULT_SCALE)
  const [dragging, setDragging] = createSignal(false)

  let globe: Globe | undefined
  let dragStartX = 0
  let dragStartY = 0
  let startPhi = DEFAULT_PHI
  let startTheta = DEFAULT_THETA

  const applyCamera = (nextPhi: number, nextTheta: number, nextScale: number) => {
    const clampedTheta = Math.max(-1.45, Math.min(1.45, nextTheta))
    const clampedScale = Math.max(0.8, Math.min(3.2, Number(nextScale.toFixed(2))))
    setPhi(nextPhi)
    setTheta(clampedTheta)
    setScale(clampedScale)
    globe?.update({
      phi: nextPhi,
      theta: clampedTheta,
      scale: clampedScale,
    })
  }

  const handlePointerDown = (e: PointerEvent) => {
    if (!canvasRef) return
    setDragging(true)
    dragStartX = e.clientX
    dragStartY = e.clientY
    startPhi = phi()
    startTheta = theta()
    canvasRef.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (!dragging()) return
    const dx = e.clientX - dragStartX
    const dy = e.clientY - dragStartY
    const sensitivity = 0.0055 / Math.max(1, scale() * 0.7)
    applyCamera(startPhi + dx * sensitivity, startTheta + dy * sensitivity, scale())
  }

  const handlePointerUp = (e: PointerEvent) => {
    if (!dragging()) return
    setDragging(false)
    if (canvasRef?.hasPointerCapture(e.pointerId)) {
      canvasRef.releasePointerCapture(e.pointerId)
    }
  }

  const handleZoomIn = () => applyCamera(phi(), theta(), scale() + 0.25)
  const handleZoomOut = () => applyCamera(phi(), theta(), scale() - 0.25)
  const handleReset = () => applyCamera(DEFAULT_PHI, DEFAULT_THETA, DEFAULT_SCALE)

  onMount(() => {
    if (!canvasRef || !containerRef || typeof window === 'undefined') return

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
        phi: phi(),
        theta: theta(),
        dark: 0,
        diffuse: 0.45,
        mapSamples: 40000,
        mapBrightness: 1.3,
        baseColor: [1, 1, 1],
        markerColor: [4 / 255, 93 / 255, 54 / 255],
        glowColor: [0.97, 0.97, 0.96],
        arcColor: [4 / 255, 93 / 255, 54 / 255],
        arcWidth: 0.22,
        arcHeight: 0.14,
        scale: scale(),
        offset: [0, 0],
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
            phi: phi(),
            theta: theta(),
            scale: scale(),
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
      <div class="relative mx-auto w-full max-w-[1440px] h-[380px] sm:h-[500px] lg:h-[580px] overflow-hidden flex items-start justify-center">
        {/* Minimalist Floating Zoom & Reset Controls */}
        <div class="absolute right-5 sm:right-8 lg:right-12 top-4 z-20 flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-md border border-black/[0.08] p-1 shadow-[0_6px_18px_rgba(17,17,17,0.06)]">
          <span class="hidden sm:inline-block px-2.5 text-[11px] font-medium text-[#767978] tabular-nums">
            Drag putar · {Math.round(scale() * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out globe"
            class="w-8 h-8 rounded-full bg-[#f6f4f2] hover:bg-[#eae7e2] active:scale-[0.94] text-[#111111] flex items-center justify-center transition-[transform,background-color] duration-150 cursor-pointer"
          >
            <Minus class="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in globe"
            class="w-8 h-8 rounded-full bg-[#f6f4f2] hover:bg-[#eae7e2] active:scale-[0.94] text-[#111111] flex items-center justify-center transition-[transform,background-color] duration-150 cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset posisi globe ke Indonesia"
            title="Reset posisi Indonesia"
            class="w-8 h-8 rounded-full bg-[#f6f4f2] hover:bg-[#eae7e2] active:scale-[0.94] text-[#111111] flex items-center justify-center transition-[transform,background-color] duration-150 cursor-pointer"
          >
            <RotateCcw class="w-3.5 h-3.5" />
          </button>
        </div>

        <div
          ref={containerRef}
          class="relative w-full max-w-[1100px] aspect-square shrink-0 -mt-8 sm:-mt-14 lg:-mt-16"
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            aria-label="Globe 3D interaktif jaringan donasi menuju Kalimantan"
            class={`w-full h-full block touch-none ${
              dragging() ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          />
        </div>

        {/* Soft bottom horizon melt into pure white Section 4 */}
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-28 bg-gradient-to-t from-white via-white/70 to-transparent"
        />
      </div>
    </div>
  )
}
