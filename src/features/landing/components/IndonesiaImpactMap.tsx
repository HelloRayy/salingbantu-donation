import { createEffect, createSignal, onCleanup, onMount } from 'solid-js'
import createGlobe, { type Arc, type Globe, type Marker } from 'cobe'
import { Check, Copy, RotateCcw } from 'lucide-solid'

export interface IndonesiaImpactMapProps {
  onDonateClick?: () => void
}

const locationToAngles = (lat: number, lng: number): [number, number] => [
  Math.PI - ((lng * Math.PI) / 180 - Math.PI / 2),
  (lat * Math.PI) / 180,
]

const [DEFAULT_PHI] = locationToAngles(-2.0, 117)
const DEFAULT_THETA = 0.22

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
    size: 0.068,
    color: [31 / 255, 236 / 255, 129 / 255],
    id: 'kalimantan-hub',
  },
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

export function IndonesiaImpactMap(_props: IndonesiaImpactMapProps) {
  let canvasRef: HTMLCanvasElement | undefined
  let containerRef: HTMLDivElement | undefined
  let globe: Globe | undefined

  const [phi, setPhi] = createSignal(Number(DEFAULT_PHI.toFixed(3)))
  const [theta, setTheta] = createSignal(DEFAULT_THETA)
  const [scale, setScale] = createSignal(1.55)
  const [offsetX, setOffsetX] = createSignal(0)
  const [offsetY, setOffsetY] = createSignal(0)
  const [arcWidth, setArcWidth] = createSignal(0.24)
  const [arcHeight, setArcHeight] = createSignal(0.16)
  const [copied, setCopied] = createSignal(false)

  let dragging = false
  let lastX = 0
  let lastY = 0

  createEffect(() => {
    if (!globe) return
    globe.update({
      phi: phi(),
      theta: theta(),
      scale: scale(),
      offset: [offsetX(), offsetY()],
      arcWidth: arcWidth(),
      arcHeight: arcHeight(),
    })
  })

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
        arcWidth: arcWidth(),
        arcHeight: arcHeight(),
        scale: scale(),
        offset: [offsetX(), offsetY()],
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
            offset: [offsetX(), offsetY()],
            arcWidth: arcWidth(),
            arcHeight: arcHeight(),
            arcs: computeAnimatedArcs(elapsedSec),
          })
        }
        rafId = window.requestAnimationFrame(tick)
      }
      rafId = window.requestAnimationFrame(tick)
    }

    const onWindowPointerMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      lastX = e.clientX
      lastY = e.clientY
      setPhi((p) => Number((p + dx * 0.006).toFixed(3)))
      setTheta((t) => Number(Math.max(-1.4, Math.min(1.4, t + dy * 0.006)).toFixed(3)))
    }

    const onWindowPointerUp = () => {
      dragging = false
    }

    window.addEventListener('pointermove', onWindowPointerMove)
    window.addEventListener('pointerup', onWindowPointerUp)

    let resizeTimer: number | undefined
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(mountGlobe, 120)
    })
    ro.observe(containerRef)

    onCleanup(() => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(resizeTimer)
      window.removeEventListener('pointermove', onWindowPointerMove)
      window.removeEventListener('pointerup', onWindowPointerUp)
      ro.disconnect()
      globe?.destroy()
    })
  })

  const handlePointerDown = (e: PointerEvent) => {
    e.preventDefault()
    dragging = true
    lastX = e.clientX
    lastY = e.clientY
  }

  const handleCopyConfig = async () => {
    const config = {
      phi: phi(),
      theta: theta(),
      scale: scale(),
      offset: [offsetX(), offsetY()],
      arcWidth: arcWidth(),
      arcHeight: arcHeight(),
    }
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
    }
  }

  const handleReset = () => {
    setPhi(Number(DEFAULT_PHI.toFixed(3)))
    setTheta(DEFAULT_THETA)
    setScale(1.55)
    setOffsetX(0)
    setOffsetY(0)
    setArcWidth(0.24)
    setArcHeight(0.16)
  }

  return (
    <div class="relative w-full bg-white overflow-hidden pt-2 sm:pt-4">
      {/* Half-Earth Horizon Viewport (Drag to Rotate + Calibration HUD) */}
      <div class="relative mx-auto w-full max-w-[1440px] h-[380px] sm:h-[500px] lg:h-[580px] overflow-hidden flex items-start justify-center">
        <div
          ref={containerRef}
          class="relative w-full max-w-[1160px] aspect-square shrink-0 -mt-12 sm:-mt-20 lg:-mt-24"
        >
          <canvas
            ref={canvasRef}
            aria-label="Half-Earth 3D Globe fokus Indonesia"
            class="w-full h-full block"
          />
        </div>

        {/* Dedicated full-area drag overlay (under z-30 HUD) so cobe's wrapper never blocks pointer events */}
        <div
          onPointerDown={handlePointerDown}
          class="absolute inset-0 z-20 cursor-grab active:cursor-grabbing touch-none select-none"
        />

        {/* Soft bottom horizon melt into pure white Section 4 */}
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-0 bottom-0 h-20 sm:h-28 bg-gradient-to-t from-white via-white/75 to-transparent"
        />

        {/* Temporary Calibration Controls + Copy Button */}
        <div class="absolute top-3 right-3 z-30 w-[250px] rounded-2xl border border-black/10 bg-white/95 backdrop-blur-md p-3.5 shadow-lg text-[11px] text-[#111111] space-y-2.5 tabular-nums">
          <div class="flex items-center justify-between gap-2 pb-1.5 border-b border-black/[0.08]">
            <span class="font-bold text-[12px]">Kalibrasi Globe (Drag / Slider)</span>
            <button
              type="button"
              onClick={handleReset}
              title="Reset"
              class="p-1 rounded-full hover:bg-black/5 cursor-pointer"
            >
              <RotateCcw class="w-3.5 h-3.5" />
            </button>
          </div>

          <label class="block">
            <div class="flex justify-between text-[#4a4d4c]">
              <span>phi (putar X)</span>
              <span class="font-semibold text-[#111]">{phi()}</span>
            </div>
            <input
              type="range"
              min="-3.14"
              max="6.28"
              step="0.01"
              value={phi()}
              onInput={(e) => setPhi(Number(e.currentTarget.value))}
              class="w-full accent-[#045d36]"
            />
          </label>

          <label class="block">
            <div class="flex justify-between text-[#4a4d4c]">
              <span>theta (tilt Y)</span>
              <span class="font-semibold text-[#111]">{theta()}</span>
            </div>
            <input
              type="range"
              min="-1.4"
              max="1.4"
              step="0.01"
              value={theta()}
              onInput={(e) => setTheta(Number(e.currentTarget.value))}
              class="w-full accent-[#045d36]"
            />
          </label>

          <label class="block">
            <div class="flex justify-between text-[#4a4d4c]">
              <span>scale (zoom)</span>
              <span class="font-semibold text-[#111]">{scale()}</span>
            </div>
            <input
              type="range"
              min="0.8"
              max="3.5"
              step="0.05"
              value={scale()}
              onInput={(e) => setScale(Number(e.currentTarget.value))}
              class="w-full accent-[#045d36]"
            />
          </label>

          <label class="block">
            <div class="flex justify-between text-[#4a4d4c]">
              <span>offsetX / offsetY</span>
              <span class="font-semibold text-[#111]">
                {offsetX()} / {offsetY()}
              </span>
            </div>
            <div class="grid grid-cols-2 gap-1.5 mt-0.5">
              <input
                type="range"
                min="-600"
                max="600"
                step="10"
                value={offsetX()}
                onInput={(e) => setOffsetX(Number(e.currentTarget.value))}
                class="w-full accent-[#045d36]"
              />
              <input
                type="range"
                min="-600"
                max="600"
                step="10"
                value={offsetY()}
                onInput={(e) => setOffsetY(Number(e.currentTarget.value))}
                class="w-full accent-[#045d36]"
              />
            </div>
          </label>

          <label class="block">
            <div class="flex justify-between text-[#4a4d4c]">
              <span>arcWidth / Height</span>
              <span class="font-semibold text-[#111]">
                {arcWidth()} / {arcHeight()}
              </span>
            </div>
            <div class="grid grid-cols-2 gap-1.5 mt-0.5">
              <input
                type="range"
                min="0.08"
                max="1.0"
                step="0.02"
                value={arcWidth()}
                onInput={(e) => setArcWidth(Number(e.currentTarget.value))}
                class="w-full accent-[#045d36]"
              />
              <input
                type="range"
                min="0.04"
                max="0.5"
                step="0.02"
                value={arcHeight()}
                onInput={(e) => setArcHeight(Number(e.currentTarget.value))}
                class="w-full accent-[#045d36]"
              />
            </div>
          </label>

          <button
            type="button"
            onClick={() => void handleCopyConfig()}
            class="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111111] hover:bg-[#262626] active:scale-[0.97] text-white font-semibold py-2 px-3 transition-all cursor-pointer"
          >
            {copied() ? (
              <>
                <Check class="w-3.5 h-3.5 text-[#1fec81]" />
                <span>Tersalin! Paste ke chat</span>
              </>
            ) : (
              <>
                <Copy class="w-3.5 h-3.5" />
                <span>Copy Config Globe</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
