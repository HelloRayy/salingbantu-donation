import { For, createSignal, onCleanup, onMount } from 'solid-js'
import createGlobe, { type Globe } from 'cobe'

export interface IndonesiaImpactMapProps {
  onDonateClick?: () => void
}

type Place = [number, number]

interface DonationRoute {
  id: string
  fromLabel: string
  amount: string
  from: Place
  to: Place
}

const KALIMANTAN_AT: Place = [-1.4, 114.2]

const ROUTES: DonationRoute[] = [
  {
    id: 'sumatra',
    fromLabel: 'Sumatra',
    amount: 'Rp 500.000',
    from: [-0.95, 100.35],
    to: KALIMANTAN_AT,
  },
  {
    id: 'jawa',
    fromLabel: 'Jakarta',
    amount: 'Rp 1.000.000',
    from: [-6.2, 106.85],
    to: KALIMANTAN_AT,
  },
  {
    id: 'bali',
    fromLabel: 'Bali',
    amount: 'Rp 250.000',
    from: [-8.65, 115.22],
    to: KALIMANTAN_AT,
  },
  {
    id: 'sulawesi',
    fromLabel: 'Makassar',
    amount: 'Rp 750.000',
    from: [-5.14, 119.43],
    to: KALIMANTAN_AT,
  },
  {
    id: 'papua',
    fromLabel: 'Papua',
    amount: 'Rp 350.000',
    from: [-2.53, 140.71],
    to: KALIMANTAN_AT,
  },
]

// Locked calibrated static camera focused on Indonesia
const GLOBE_CONFIG = {
  phi: 2.685,
  theta: -0.43,
  scale: 1.25,
  offset: [40, 0] as [number, number],
}

const RAD = Math.PI / 180
const STEPS = 48
const ROUTE_DURATION_SEC = 4.0

/** A place on the globe in COBE's coordinate system */
function locate([lat, lng]: Place): [number, number, number] {
  const up = lat * RAD
  const turn = lng * RAD - Math.PI
  return [
    -Math.cos(up) * Math.cos(turn),
    Math.sin(up),
    Math.cos(up) * Math.sin(turn),
  ]
}

/** Project 3D point onto normalized disc (-1..1), matching COBE's shader */
function project([x, y, z]: [number, number, number], phi: number, theta: number) {
  const c = Math.cos(theta)
  const d = Math.cos(phi)
  const e = Math.sin(theta)
  const f = Math.sin(phi)
  return [
    d * x + f * z,
    f * e * x + c * y - d * e * z,
    -f * c * x + e * y + d * c * z,
  ] as const
}

/**
 * Static calibrated light-mode WebGL Globe (COBE v2) focused on Indonesia
 * with sequential GlobePayments-style SVG great-circle arcs (one island at a time)
 * flowing into Kalimantan.
 */
export function IndonesiaImpactMap(_props: IndonesiaImpactMapProps) {
  let stageRef: HTMLDivElement | undefined
  let globeBoxRef: HTMLDivElement | undefined
  let canvasRef: HTMLCanvasElement | undefined
  let trackPathRef: SVGPathElement | undefined
  let linePathRef: SVGPathElement | undefined
  let coinPathRef: SVGPathElement | undefined
  let gradRef: SVGLinearGradientElement | undefined
  let fromTagRef: HTMLDivElement | undefined
  let toTagRef: HTMLDivElement | undefined

  const [routeIdx, setRouteIdx] = createSignal(0)
  let routeElapsed = 0

  const currentRoute = () => ROUTES[routeIdx()]

  const selectRoute = (idx: number) => {
    setRouteIdx(idx)
    routeElapsed = 0
  }

  onMount(() => {
    if (!canvasRef || !globeBoxRef || !stageRef || typeof window === 'undefined') return

    let globe: Globe | undefined
    let rafId = 0
    let lastTime = performance.now()
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const mountGlobe = () => {
      if (!canvasRef || !globeBoxRef) return
      const size = Math.max(320, Math.round(globeBoxRef.clientWidth))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      globe?.destroy()
      globe = createGlobe(canvasRef, {
        devicePixelRatio: dpr,
        width: size,
        height: size,
        phi: GLOBE_CONFIG.phi,
        theta: GLOBE_CONFIG.theta,
        dark: 0,
        diffuse: 0.45,
        mapSamples: 40000,
        mapBrightness: 1.3,
        baseColor: [1, 1, 1],
        markerColor: [4 / 255, 93 / 255, 54 / 255],
        glowColor: [0.97, 0.97, 0.96],
        scale: GLOBE_CONFIG.scale,
        offset: GLOBE_CONFIG.offset,
        opacity: 0.98,
        markers: [],
        arcs: [],
      })
    }

    mountGlobe()

    const renderOverlay = (now: number) => {
      const delta = Math.min(0.05, (now - lastTime) / 1000)
      lastTime = now

      if (reducedMotion) {
        routeElapsed = 2.6
      } else {
        routeElapsed += delta
        if (routeElapsed >= ROUTE_DURATION_SEC) {
          routeElapsed = 0
          setRouteIdx((prev) => (prev + 1) % ROUTES.length)
        }
      }

      const route = ROUTES[routeIdx()]
      const box = globeBoxRef
      const stage = stageRef
      if (box && stage && trackPathRef && linePathRef && coinPathRef && gradRef) {
        const boxWidth = box.offsetWidth
        const radius = boxWidth / 2
        // Center of the COBE sphere in stage coordinates (offset[0]/2 matches COBE shader)
        const cx = box.offsetLeft + radius + GLOBE_CONFIG.offset[0] / 2
        const cy = box.offsetTop + radius + GLOBE_CONFIG.offset[1] / 2

        const screen = (pt: readonly [number, number, number]) =>
          [cx + pt[0] * radius, cy - pt[1] * radius] as const

        const a = locate(route.from)
        const b = locate(route.to)
        const near = project(a, GLOBE_CONFIG.phi, GLOBE_CONFIG.theta)
        const far = project(b, GLOBE_CONFIG.phi, GLOBE_CONFIG.theta)

        // Walk great-circle arc from origin island to Kalimantan with smooth lift
        const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
        const gap = Math.max(0.001, Math.acos(dot))
        const sinGap = Math.sin(gap)

        const pts: string[] = []
        for (let step = 0; step <= STEPS; step += 1) {
          const t = step / STEPS
          const lift = (1 + 1.45 * gap * t * (1 - t)) / sinGap
          const k = Math.sin((1 - t) * gap)
          const l = Math.sin(t * gap)
          const p3: [number, number, number] = [
            (a[0] * k + b[0] * l) * lift,
            (a[1] * k + b[1] * l) * lift,
            (a[2] * k + b[2] * l) * lift,
          ]
          const [sx, sy] = screen(project(p3, GLOBE_CONFIG.phi, GLOBE_CONFIG.theta))
          pts.push(`${sx.toFixed(1)} ${sy.toFixed(1)}`)
        }

        const pathD = `M${pts.join('L')}`
        trackPathRef.setAttribute('d', pathD)
        linePathRef.setAttribute('d', pathD)
        coinPathRef.setAttribute('d', pathD)

        // Smoothstep draw progress (0.35s -> 1.45s)
        const go = Math.min(Math.max((routeElapsed - 0.35) / 1.1, 0), 1)
        const drawn = go * go * (3 - 2 * go)
        const beat = reducedMotion ? 0 : ((routeElapsed - 1.55) / 1.8) % 1

        linePathRef.style.strokeDashoffset = `${1 - drawn}`
        linePathRef.style.opacity = drawn > 0 ? '1' : '0'
        coinPathRef.style.strokeDashoffset = `${0.08 - beat * 1.16}`
        coinPathRef.style.opacity = beat > 0 && drawn === 1 ? '1' : '0'

        const [headX, headY] = screen(near)
        const [tailX, tailY] = screen(far)

        gradRef.setAttribute('x1', `${headX}`)
        gradRef.setAttribute('y1', `${headY}`)
        gradRef.setAttribute('x2', `${tailX}`)
        gradRef.setAttribute('y2', `${tailY}`)

        if (fromTagRef) {
          fromTagRef.style.translate = `${headX.toFixed(1)}px ${headY.toFixed(1)}px`
          fromTagRef.dataset.shown = `${routeElapsed > 0.15}`
        }
        if (toTagRef) {
          toTagRef.style.translate = `${tailX.toFixed(1)}px ${tailY.toFixed(1)}px`
          toTagRef.dataset.shown = `${drawn > 0.94}`
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderOverlay)
      }
    }

    rafId = window.requestAnimationFrame(renderOverlay)

    let resizeTimer: number | undefined
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(mountGlobe, 120)
    })
    ro.observe(globeBoxRef)

    onCleanup(() => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(resizeTimer)
      ro.disconnect()
      globe?.destroy()
    })
  })

  return (
    <div class="relative w-full bg-white overflow-hidden pt-4 sm:pt-8 pb-6">
      {/* Spacious Half-Earth Viewport */}
      <div
        ref={stageRef}
        class="relative mx-auto w-full max-w-[1440px] h-[480px] sm:h-[640px] lg:h-[780px] overflow-hidden flex items-start justify-center"
      >
        <div
          ref={globeBoxRef}
          class="relative w-full max-w-[1160px] aspect-square shrink-0"
        >
          <canvas
            ref={canvasRef}
            aria-label="3D Globe jaringan donasi menuju Kalimantan"
            class="w-full h-full block"
          />
        </div>

        {/* GlobePayments-style 3-layer SVG Great-Circle Arc + White Traveling Spark */}
        <svg
          aria-hidden="true"
          fill="none"
          stroke-linecap="round"
          class="pointer-events-none absolute inset-0 w-full h-full z-10"
        >
          <defs>
            <linearGradient ref={gradRef} id="sb-donation-arc-grad" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#045d36" />
              <stop offset="55%" stop-color="#0d8a53" />
              <stop offset="100%" stop-color="#1fec81" />
            </linearGradient>
          </defs>
          <path ref={trackPathRef} stroke="rgba(17,17,17,0.10)" stroke-width="1.5" />
          <path
            ref={linePathRef}
            stroke="url(#sb-donation-arc-grad)"
            stroke-width="2.75"
            pathLength="1"
            stroke-dasharray="1 2"
          />
          <path
            ref={coinPathRef}
            stroke="#ffffff"
            stroke-width="2.75"
            pathLength="1"
            stroke-dasharray=".08 2"
            class="transition-opacity"
          />
        </svg>

        {/* Origin Island Pin + Floating White Pill Tag */}
        <div
          ref={fromTagRef}
          data-shown="false"
          class="group pointer-events-none absolute top-0 left-0 z-20"
        >
          <span class="absolute -top-[5px] -left-[5px] w-2.5 h-2.5 rounded-full bg-[#045d36] border-2 border-white shadow-xs opacity-0 transition-opacity duration-300 group-data-[shown=true]:opacity-100" />
          <span class="absolute left-0 top-3 -translate-x-1/2 rounded-full bg-white px-3 py-1.5 text-[12.5px] leading-none font-semibold whitespace-nowrap text-[#111111] tabular-nums opacity-0 scale-90 shadow-[0_0_0_1px_rgba(17,17,17,0.08),0_8px_20px_-6px_rgba(17,17,17,0.22)] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[shown=true]:opacity-100 group-data-[shown=true]:scale-100">
            {currentRoute().fromLabel} · {currentRoute().amount}
          </span>
        </div>

        {/* Kalimantan Destination Pin + Floating Pill Tag (replaces big green circle) */}
        <div
          ref={toTagRef}
          data-shown="false"
          class="group pointer-events-none absolute top-0 left-0 z-20"
        >
          <span class="absolute -top-[5px] -left-[5px] w-2.5 h-2.5 rounded-full bg-[#1fec81] border-2 border-white shadow-xs opacity-0 transition-opacity duration-300 group-data-[shown=true]:opacity-100" />
          <span class="absolute left-0 bottom-3 -translate-x-1/2 rounded-full bg-[#111111] px-3 py-1.5 text-[12.5px] leading-none font-semibold whitespace-nowrap text-white tabular-nums opacity-0 scale-90 shadow-[0_8px_20px_-6px_rgba(17,17,17,0.35)] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-data-[shown=true]:opacity-100 group-data-[shown=true]:scale-100">
            Kalimantan · +{currentRoute().amount}
          </span>
        </div>

        {/* Soft bottom horizon melt into pure white Section 4 */}
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-36 bg-gradient-to-t from-white via-white/80 to-transparent z-20"
        />

        {/* Minimal Sequential Route Selector Pills (Bottom Center) */}
        <div class="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center justify-center gap-1.5 px-4">
          <For each={ROUTES}>
            {(item, idx) => (
              <button
                type="button"
                aria-pressed={idx() === routeIdx()}
                onClick={() => selectRoute(idx())}
                class={`rounded-full px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] cursor-pointer ${
                  idx() === routeIdx()
                    ? 'bg-[#111111] text-white'
                    : 'bg-[#f6f4f2] text-[#4a4d4c] hover:bg-[#eae7e2] hover:text-[#111111]'
                }`}
              >
                {item.fromLabel} → Kalimantan
              </button>
            )}
          </For>
        </div>
      </div>
    </div>
  )
}
