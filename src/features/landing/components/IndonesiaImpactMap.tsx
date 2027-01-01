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
    let scaledOffsetX = GLOBE_CONFIG.offset[0]
    let isInView = false
    let hasMountedGlobe = false
    let lastGeometryKey = ''
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Cached layout metrics (never read offsetWidth/offsetLeft inside 60fps rAF)
    let cachedRadius = 0
    let cachedCx = 0
    let cachedCy = 0
    let cachedStageWidth = 0

    const measureLayout = () => {
      if (!globeBoxRef || !stageRef) return
      const boxWidth = globeBoxRef.offsetWidth
      cachedRadius = boxWidth / 2
      cachedCx = globeBoxRef.offsetLeft + cachedRadius + scaledOffsetX / 2
      cachedCy = globeBoxRef.offsetTop + cachedRadius + GLOBE_CONFIG.offset[1] / 2
      cachedStageWidth = stageRef.clientWidth
      lastGeometryKey = ''
    }

    const mountGlobe = () => {
      if (!canvasRef || !globeBoxRef) return
      hasMountedGlobe = true
      const size = Math.max(320, Math.round(globeBoxRef.clientWidth))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const isCompact = window.innerWidth < 768
      scaledOffsetX = Math.round((size / 1160) * GLOBE_CONFIG.offset[0])
      measureLayout()

      globe?.destroy()
      globe = createGlobe(canvasRef, {
        devicePixelRatio: dpr,
        width: size,
        height: size,
        phi: GLOBE_CONFIG.phi,
        theta: GLOBE_CONFIG.theta,
        dark: 0,
        diffuse: 0.45,
        mapSamples: isCompact ? 16000 : 30000,
        mapBrightness: 1.3,
        baseColor: [1, 1, 1],
        markerColor: [4 / 255, 93 / 255, 54 / 255],
        glowColor: [0.97, 0.97, 0.96],
        scale: GLOBE_CONFIG.scale,
        offset: [scaledOffsetX, GLOBE_CONFIG.offset[1]],
        opacity: 0.98,
        markers: [],
        arcs: [],
      })
    }

    const clampPillShift = (el: HTMLDivElement | undefined, x: number) => {
      if (!el || cachedStageWidth <= 0) return
      const pill = el.querySelector<HTMLElement>('[data-pill-badge]')
      if (!pill) return
      const halfW = pill.offsetWidth / 2
      const pad = 12
      const minX = halfW + pad
      const maxX = Math.max(minX, cachedStageWidth - halfW - pad)
      const shift = Math.max(minX - x, Math.min(maxX - x, 0))
      pill.style.marginLeft = `${shift.toFixed(1)}px`
    }

    const renderOverlay = (now: number) => {
      rafId = 0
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
      if (cachedRadius > 0 && trackPathRef && linePathRef && coinPathRef && gradRef) {
        const geometryKey = `${route.id}:${cachedRadius}:${cachedCx}:${cachedCy}:${cachedStageWidth}`
        if (geometryKey !== lastGeometryKey) {
          lastGeometryKey = geometryKey
          const radius = cachedRadius
          const cx = cachedCx
          const cy = cachedCy

          const screen = (pt: readonly [number, number, number]) =>
            [cx + pt[0] * radius, cy - pt[1] * radius] as const

          const a = locate(route.from)
          const b = locate(route.to)
          const near = project(a, GLOBE_CONFIG.phi, GLOBE_CONFIG.theta)
          const far = project(b, GLOBE_CONFIG.phi, GLOBE_CONFIG.theta)

          const [headX, headY] = screen(near)
          const [tailX, tailY] = screen(far)

          const dx = tailX - headX
          const dy = tailY - headY
          const dist = Math.max(1, Math.hypot(dx, dy))
          let nx = -dy / dist
          let ny = dx / dist
          if (Math.abs(ny) < 0.25) {
            if (nx > 0) {
              nx = -nx
              ny = -ny
            }
          } else if (ny > 0) {
            nx = -nx
            ny = -ny
          }
          const archHeight = Math.max(48, Math.min(130, dist * 0.36))
          const ctrlX = (headX + tailX) / 2 + nx * archHeight
          const ctrlY = (headY + tailY) / 2 + ny * archHeight

          const pathD = `M${headX.toFixed(1)} ${headY.toFixed(1)} Q${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${tailX.toFixed(1)} ${tailY.toFixed(1)}`
          trackPathRef.setAttribute('d', pathD)
          linePathRef.setAttribute('d', pathD)
          coinPathRef.setAttribute('d', pathD)

          gradRef.setAttribute('x1', `${headX}`)
          gradRef.setAttribute('y1', `${headY}`)
          gradRef.setAttribute('x2', `${tailX}`)
          gradRef.setAttribute('y2', `${tailY}`)

          if (fromTagRef) {
            fromTagRef.style.translate = `${headX.toFixed(1)}px ${headY.toFixed(1)}px`
            clampPillShift(fromTagRef, headX)
          }
          if (toTagRef) {
            toTagRef.style.translate = `${tailX.toFixed(1)}px ${tailY.toFixed(1)}px`
            clampPillShift(toTagRef, tailX)
          }
        }

        // Smoothstep draw progress (0.35s -> 1.45s) — pure compositor/stroke updates only
        const go = Math.min(Math.max((routeElapsed - 0.35) / 1.1, 0), 1)
        const drawn = go * go * (3 - 2 * go)
        const beat = reducedMotion ? 0 : ((routeElapsed - 1.55) / 1.8) % 1

        linePathRef.style.strokeDashoffset = `${1 - drawn}`
        linePathRef.style.opacity = drawn > 0 ? '1' : '0'
        coinPathRef.style.strokeDashoffset = `${0.1 - beat * 1.18}`
        coinPathRef.style.opacity = beat > 0 && drawn === 1 ? '1' : '0'

        if (fromTagRef) {
          const showFrom = routeElapsed > 0.15
          fromTagRef.style.opacity = showFrom ? '1' : '0'
          fromTagRef.dataset.shown = `${showFrom}`
        }
        if (toTagRef) {
          const showTo = drawn > 0.94
          toTagRef.style.opacity = showTo ? '1' : '0'
          toTagRef.dataset.shown = `${showTo}`
        }
      }

      if (!reducedMotion && isInView) {
        rafId = window.requestAnimationFrame(renderOverlay)
      }
    }

    const startLoop = () => {
      if (!rafId && isInView) {
        lastTime = performance.now()
        rafId = window.requestAnimationFrame(renderOverlay)
      }
    }

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        isInView = entry.isIntersecting
        if (isInView) {
          if (!hasMountedGlobe) mountGlobe()
          else measureLayout()
          startLoop()
        } else {
          stopLoop()
        }
      },
      { rootMargin: '240px 0px' },
    )
    io.observe(stageRef)

    let resizeTimer: number | undefined
    const ro = new ResizeObserver(() => {
      measureLayout()
      if (!hasMountedGlobe) return
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(mountGlobe, 120)
    })
    ro.observe(globeBoxRef)

    onCleanup(() => {
      stopLoop()
      window.clearTimeout(resizeTimer)
      io.disconnect()
      ro.disconnect()
      globe?.destroy()
    })
  })

  return (
    <div class="relative w-full bg-white overflow-hidden pt-4 sm:pt-8 pb-0">
      {/* Spacious Half-Earth Viewport */}
      <div
        ref={stageRef}
        class="relative mx-auto w-full max-w-[1440px] h-[340px] sm:h-[640px] lg:h-[780px] overflow-hidden flex items-start justify-center"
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

        {/* GlobePayments-style 3-layer SVG Arc (Option C: Emerald -> Amber) + White Traveling Spark */}
        <svg
          aria-hidden="true"
          fill="none"
          stroke-linecap="round"
          class="pointer-events-none absolute inset-0 w-full h-full z-10"
        >
          <defs>
            <linearGradient ref={gradRef} id="sb-donation-arc-grad" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#045d36" />
              <stop offset="45%" stop-color="#10b981" />
              <stop offset="78%" stop-color="#f59e0b" />
              <stop offset="100%" stop-color="#f97316" />
            </linearGradient>
          </defs>
          <path ref={trackPathRef} stroke="rgba(17,17,17,0.08)" stroke-width="2" />
          <path
            ref={linePathRef}
            stroke="url(#sb-donation-arc-grad)"
            stroke-width="3.6"
            pathLength="1"
            stroke-dasharray="1 2"
          />
          <path
            ref={coinPathRef}
            stroke="#ffffff"
            stroke-width="3.4"
            pathLength="1"
            stroke-dasharray=".1 2"
            class="transition-opacity"
          />
        </svg>

        {/* Origin Island Pin (Emerald + 3px White Ring) + Pure White Pill Badge */}
        <div
          ref={fromTagRef}
          data-shown="false"
          style={{
            opacity: '0',
            transition: 'opacity 300ms cubic-bezier(0.23, 1, 0.32, 1)',
          }}
          class="pointer-events-none absolute top-0 left-0 z-20"
        >
          <span class="absolute -top-[7px] -left-[7px] w-3.5 h-3.5 rounded-full bg-[#045d36] border-[3px] border-white shadow-[0_2px_8px_rgba(17,17,17,0.22)]" />
          <span
            data-pill-badge
            class="absolute left-0 top-4 -translate-x-1/2 inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-white border border-black/[0.10] px-2.5 py-1.5 sm:px-4 sm:py-2 text-[11.5px] sm:text-[13.5px] leading-none font-semibold tracking-[-0.015em] whitespace-nowrap text-[#111111] tabular-nums shadow-[0_6px_18px_-4px_rgba(17,17,17,0.14)]"
          >
            <span class="font-medium text-[#5c605e]">{currentRoute().fromLabel}</span>
            <span class="text-[#111111]/25">·</span>
            <span>{currentRoute().amount}</span>
          </span>
        </div>

        {/* Kalimantan Destination Pin (Amber + 3px White Ring) + Pure White Pill Badge */}
        <div
          ref={toTagRef}
          data-shown="false"
          style={{
            opacity: '0',
            transition: 'opacity 300ms cubic-bezier(0.23, 1, 0.32, 1)',
          }}
          class="pointer-events-none absolute top-0 left-0 z-20"
        >
          <span class="absolute -top-[7px] -left-[7px] w-3.5 h-3.5 rounded-full bg-[#f97316] border-[3px] border-white shadow-[0_2px_8px_rgba(17,17,17,0.22)]" />
          <span
            data-pill-badge
            class="absolute left-0 bottom-4 -translate-x-1/2 inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-white border border-black/[0.10] px-2.5 py-1.5 sm:px-4 sm:py-2 text-[11.5px] sm:text-[13.5px] leading-none font-semibold tracking-[-0.015em] whitespace-nowrap text-[#111111] tabular-nums shadow-[0_6px_18px_-4px_rgba(17,17,17,0.14)]"
          >
            <span class="font-medium text-[#5c605e]">Kalimantan</span>
            <span class="text-[#111111]/25">·</span>
            <span class="text-[#045d36]">+{currentRoute().amount}</span>
          </span>
        </div>

        {/* Soft bottom horizon melt into pure white */}
        <div
          aria-hidden="true"
          class="pointer-events-none absolute inset-x-0 bottom-0 h-40 sm:h-52 z-20"
          style={{
            background:
              'linear-gradient(to top, #ffffff 0%, #ffffff 22%, rgba(255,255,255,0.88) 52%, rgba(255,255,255,0) 100%)',
          }}
        />
      </div>
    </div>
  )
}
