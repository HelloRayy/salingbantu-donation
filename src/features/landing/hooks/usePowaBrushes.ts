// Exact 1:1 port of the official drawing & brush engine from powa.snp.agency/donate-&-create
// Includes all 4 official brushes, cubic spline interpolator, real bristle PNG, and real MP3 audio.

export type PowaBrushId = 'brush1' | 'brush2' | 'brush3' | 'brush4'

export interface PowaBrushMeta {
  id: PowaBrushId
  label: string
  image: string
  soundSrc: string
  soundVolume: number
}

export const POWA_BRUSHES: PowaBrushMeta[] = [
  {
    id: 'brush1',
    label: 'GRAFFITI',
    image: '/images/brushes/brush1.png',
    soundSrc: '/music/Brush1_Grafiti.mp3',
    soundVolume: 0.3,
  },
  {
    id: 'brush2',
    label: 'WET BRUSH',
    image: '/images/brushes/brush2.png',
    soundSrc: '/music/Brush2_WetPaintbrush.mp3',
    soundVolume: 1,
  },
  {
    id: 'brush3',
    label: 'ROLLER',
    image: '/images/brushes/brush3.png',
    soundSrc: '/music/Brush3_Roller.mp3',
    soundVolume: 1,
  },
  {
    id: 'brush4',
    label: 'MARKER',
    image: '/images/brushes/brush4.png',
    soundSrc: '/music/Brush4_Marker.mp3',
    soundVolume: 0.3,
  },
]

export interface PowaBrushInstance {
  startStroke(x: number, y: number, pressure?: number): void
  moveStroke(x: number, y: number, pressure?: number): void
  endStroke(x: number, y: number, pressure?: number): void
  setScale(scale: number): void
  render(ctx: CanvasRenderingContext2D): void
  dispose?(): void
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val))
}

function randSigned() {
  return 2 * Math.random() - 1
}

// ---------- Brush 1: Graffiti / Spray with Splashing & Dripping Drops (exact rI) ----------
interface TipHair {
  x: number
  y: number
  inkAmount: number
  color: string
  latestPos: { x: number; y: number }
}

interface PaintDrop {
  x: number
  y: number
  size: number
  color: string
  strokeId: string | null
  life: number
  latestPos: { x: number; y: number }
  xOffRatio: number
}

function createGraffitiBrush(): PowaBrushInstance {
  const SPLASHING_BRUSH_SPEED = 75
  const color = '#a133ff'
  const defaultSize = 35
  let size = 35
  let inkAmount = 3.5
  let x = 0
  let y = 0
  let mouse = { x: 0, y: 0 }
  let latestPos: { x: number; y: number } | null = null
  let strokeId: string | null = null
  const drops: PaintDrop[] = []
  let tip: TipHair[] = []

  const resetTip = () => {
    tip = []
    const d = 0.5 * size
    const angleBase = 2 * Math.PI * Math.random()
    const count = Math.max(1, Math.floor((d * d * Math.PI) / inkAmount))
    for (let i = 0; i < count; i++) {
      const e = d * Math.random()
      const r = 0.5 * e
      const n = 2 * Math.PI * Math.random()
      const s = e * Math.sin(n)
      const a = r * Math.cos(n)
      const o = Math.cos(angleBase)
      const l = Math.sin(angleBase)
      const hx = x + s * o - a * l
      const hy = y + s * l + a * o
      tip.push({
        x: hx,
        y: hy,
        inkAmount,
        color,
        latestPos: { x: hx, y: hy },
      })
    }
  }

  return {
    startStroke(px, py) {
      if (strokeId) return
      mouse = { x: px, y: py }
      x = px
      y = py
      resetTip()
      strokeId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const t = (16 * Math.random()) | 0
        return (c === 'x' ? t : (3 & t) | 8).toString(16)
      })
    },
    moveStroke(px, py) {
      mouse = { x: px, y: py }
    },
    endStroke() {
      strokeId = null
      latestPos = null
    },
    setScale(scale) {
      const safeScale = Math.max(0.05, scale)
      size = defaultSize * safeScale
      inkAmount = Math.max(0.5, (0.05 * size) / safeScale)
    },
    render(ctx) {
      const isStroke = Boolean(strokeId)
      if (!latestPos) latestPos = { x, y }
      latestPos.x = x
      latestPos.y = y
      x = mouse.x
      y = mouse.y

      // Render active dripping paint drops even after pointer release
      if (drops.length > 0) {
        const maxDistSq = size * size
        for (let i = 0; i < drops.length; i++) {
          const drop = drops[i]
          const dx = x - drop.x
          const dy = y - drop.y
          if ((isStroke && maxDistSq > dx * dx + dy * dy && strokeId !== drop.strokeId) || drop.life <= 0) {
            drops.splice(i, 1)
            i--
            continue
          }
          if (Math.random() < 0.03) {
            drop.xOffRatio += 0.06 * Math.random() - 0.03
          } else if (Math.random() < 0.1) {
            drop.xOffRatio *= 0.003
          }
          drop.latestPos.x = drop.x
          drop.latestPos.y = drop.y
          drop.x += drop.life * drop.xOffRatio
          drop.y += 0.5 * drop.life * Math.random()
          drop.life -= 0.04 * Math.random() + 0.01

          ctx.save()
          ctx.lineCap = 'round'
          ctx.lineJoin = 'round'
          ctx.strokeStyle = drop.color
          ctx.lineWidth = drop.size + 0.3 * drop.life
          ctx.beginPath()
          ctx.moveTo(drop.latestPos.x, drop.latestPos.y)
          ctx.lineTo(drop.x, drop.y)
          ctx.stroke()
          ctx.restore()
        }
      }

      if (!isStroke) return

      const dx = x - latestPos.x
      const dy = y - latestPos.y
      const dist = Math.sqrt(dx * dx + dy * dy)

      // Splashing spray dots when moving fast
      if (dist > SPLASHING_BRUSH_SPEED) {
        const count = (((dist - SPLASHING_BRUSH_SPEED) * 0.5) | 0) * Math.random()
        ctx.save()
        ctx.fillStyle = color
        ctx.beginPath()
        for (let i = 0; i < (count | 0); i++) {
          const d = (dist - 1) * Math.random() + 1
          const p = 2 * Math.PI * Math.random()
          const m = 5 * Math.random()
          const gx = x + d * Math.sin(p)
          const gy = y + d * Math.cos(p)
          ctx.moveTo(gx + m, gy)
          ctx.arc(gx, gy, m, 0, 2 * Math.PI, false)
        }
        ctx.fill()
        ctx.restore()
      } else if (dist < 2 * inkAmount && Math.random() < 0.05) {
        // Dripping drop when moving slow
        drops.push({
          x,
          y,
          size: (size + inkAmount) * 0.5 * (0.15 * Math.random() + 0.1),
          color,
          strokeId,
          life: 1.5 * ((size + inkAmount) * 0.5 * (0.15 * Math.random() + 0.1)),
          latestPos: { x, y },
          xOffRatio: 0,
        })
      }

      // Render bristle tip hairs
      for (let i = 0; i < tip.length; i++) {
        const h = tip[i]
        h.latestPos.x = h.x
        h.latestPos.y = h.y
        h.x += dx
        h.y += dy
        const s = clamp(dist ? h.inkAmount / dist : 0, 0, 1)
        ctx.save()
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.strokeStyle = h.color
        ctx.lineWidth = h.inkAmount * s
        ctx.beginPath()
        ctx.moveTo(h.latestPos.x, h.latestPos.y)
        ctx.lineTo(h.x, h.y)
        ctx.stroke()
        ctx.restore()
      }
    },
    dispose() {
      tip.length = 0
      drops.length = 0
    },
  }
}

// ---------- Cubic Spline Pointer Interpolator (exact rM) ----------
function createSplinePointer(minDistance: number, steps: number) {
  const minSquaredDistance = minDistance * minDistance
  const interpolatedPts = new Array<number>(2 * steps)
  const smoothing = 0.27
  const history = new Array<number>(8).fill(0)

  const cubic = (t: number, p0: number, p1: number, p2: number, p3: number) => {
    const e = p3 - p2 - p1 + p0
    const r = p1 - p0 - e
    return e * t * t * t + r * t * t + (p2 - p1) * t + p0
  }

  return {
    onPointerDown(x: number, y: number) {
      history[0] = history[2] = history[4] = history[6] = x
      history[1] = history[3] = history[5] = history[7] = y
    },
    onPointerMove(x: number, y: number, pressure = 0) {
      const sqDist = Math.abs(Math.pow(x - history[0], 2) + Math.pow(y - history[1], 2))
      if (sqDist <= minSquaredDistance) return null

      const copy = history.concat()
      let shift = 0
      for (let i = 0; i < history.length; i++) {
        if (i + 2 < history.length) {
          history[i + 2] = copy[i]
          shift++
        } else {
          history[i - shift] = copy[i]
        }
      }
      const dx = x - history[0]
      const dy = y - history[1]
      history[0] += dx * (1 - smoothing)
      history[1] += dy * (1 - smoothing)

      for (let i = 0; i < interpolatedPts.length; i += 2) {
        const t = (0.5 * i + 0.25) / (interpolatedPts.length / 2)
        interpolatedPts[i] = cubic(t, history[0], history[2], history[4], history[6])
        interpolatedPts[i + 1] = cubic(t, history[1], history[3], history[5], history[7])
      }

      return {
        pts: interpolatedPts,
        squaredSpeed: sqDist,
        pressure,
        direction: Math.atan2(dy, dx) + Math.PI,
      }
    },
  }
}

// ---------- Brush 2: Wet Paintbrush with Official Bristles PNG (exact rZ[1]) ----------
function drawRotatedStamp(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  angle: number,
) {
  if (!img.complete || img.naturalWidth === 0) return
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.drawImage(img, -w / 2, -h / 2, w, h)
  ctx.rotate(-angle)
  ctx.translate(-x, -y)
}

function createWetPaintbrush(): PowaBrushInstance {
  let activeCtx: CanvasRenderingContext2D | null = null
  let scale = 1
  const pressureSensitivity = 4.749527410207946
  const speedSensitivity = 7.017958412098302
  const angleSensitivity = 21.325614366729678
  const minSize = 1
  const calligAngle = 135
  const pointer = createSplinePointer(5, 20)

  const bristles = new Image()
  if (typeof window !== 'undefined') {
    bristles.src = '/icons/brushes/brush-1-purple.png'
  }

  return {
    setScale(s) {
      scale = s
    },
    startStroke(x, y, pressure = 0) {
      pointer.onPointerDown(x, y)
      if (!activeCtx) return
      const size = (minSize + pressureSensitivity * pressure) * scale
      drawRotatedStamp(activeCtx, bristles, x, y, size, size, 2 * Math.PI * Math.random())
    },
    moveStroke(x, y, pressure = 0) {
      if (!activeCtx) return
      const res = pointer.onPointerMove(x, y, pressure)
      if (!res) return
      const speed = Math.sqrt(res.squaredSpeed)
      const c = Math.max(
        0,
        (speedSensitivity * speed) / (speed + 300) +
          pressureSensitivity * res.pressure +
          angleSensitivity * (0.5 * Math.cos(Math.PI - res.direction + calligAngle) + 0.5),
      )
      const size = (minSize + c) * scale
      for (let i = 0; i < res.pts.length; i += 2) {
        drawRotatedStamp(
          activeCtx,
          bristles,
          res.pts[i],
          res.pts[i + 1],
          size,
          size,
          2 * Math.PI * Math.random(),
        )
      }
    },
    endStroke() {
      // Composite operation reset handled by hook loop
    },
    render(ctx) {
      activeCtx = ctx
    },
  }
}

// ---------- Brush 3: Roller 50 Spring-Physics Particles (exact rZ[2]) ----------
function createRollerBrush(): PowaBrushInstance {
  const particles = Array.from({ length: 50 }, () => ({
    x: randSigned(),
    y: randSigned(),
    vx: 0,
    vy: 0,
    hue: 0,
    hueOffset: 20 * Math.random(),
  }))
  let scale = 1
  const state = { isDown: 0, smoothedDown: 0, pos: { x: 0, y: 0 } }

  return {
    setScale(s) {
      scale = s
    },
    startStroke(x, y) {
      state.pos = { x, y }
      for (const p of particles) {
        p.x = x
        p.y = y
        p.vx = -(15 * randSigned())
        p.vy = -(15 * randSigned())
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.6
        p.vy *= 0.6
      }
      state.isDown = 1
    },
    moveStroke(x, y) {
      state.pos = { x, y }
    },
    endStroke(x, y) {
      state.isDown = 0
      state.pos = { x, y }
    },
    render(ctx) {
      ctx.lineCap = 'round'
      state.smoothedDown += (state.isDown - state.smoothedDown) * 0.2
      if (state.smoothedDown < 0.005) return

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const dist = Math.hypot(p.x - state.pos.x, p.y - state.pos.y)
        const frac = i / particles.length
        const cx = p.x + frac * p.vx
        const cy = p.y + frac * p.vy
        const targetHue = p.hueOffset + (360 * Math.atan2(cx, cy)) / Math.PI
        p.hue += (targetHue - p.hue) * (frac / 2 + 0.5) * 0.2
        const h = clamp(180 + p.hue, 275, 282)

        ctx.strokeStyle = `hsla(${h}, 85%, 50%, 0.3)`
        ctx.globalAlpha = state.smoothedDown * Math.min(dist / 50, 1)
        ctx.beginPath()
        ctx.lineWidth = 20 * state.smoothedDown * scale
        ctx.moveTo(p.x + p.vx * (0.5 - frac), p.y + p.vy * (0.5 - frac))

        p.vx += (state.pos.x - p.x + 15 * randSigned()) / 2
        p.vy += (state.pos.y - p.y + 15 * randSigned()) / 2
        p.vx *= Math.min(dist / 50, 1)
        p.vy *= Math.min(dist / 50, 1)
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.6
        p.vy *= 0.6

        ctx.lineTo(p.x + p.vx * frac, p.y + p.vy * frac)
        ctx.stroke()
      }
    },
  }
}

// ---------- Brush 4: Marker (exact rZ[3]) ----------
function createMarkerBrush(): PowaBrushInstance {
  const size = 10
  const color = '#a133ff'
  let scale = 1
  let cur = { x: 0, y: 0 }
  let prev = { x: 0, y: 0 }
  let active = false

  return {
    setScale(s) {
      scale = s
    },
    startStroke(x, y) {
      prev = { x, y }
      cur = { x, y }
      active = true
    },
    moveStroke(x, y) {
      cur = { x, y }
    },
    endStroke() {
      active = false
    },
    render(ctx) {
      if (!active) return
      ctx.globalAlpha = 1
      ctx.strokeStyle = color
      ctx.beginPath()
      ctx.lineWidth = size * scale
      ctx.lineCap = 'round'
      ctx.moveTo(prev.x, prev.y)
      ctx.lineTo(cur.x, cur.y)
      ctx.stroke()
      prev = { x: cur.x, y: cur.y }
    },
  }
}

export function createOfficialPowaBrush(id: PowaBrushId): PowaBrushInstance {
  switch (id) {
    case 'brush1':
      return createGraffitiBrush()
    case 'brush2':
      return createWetPaintbrush()
    case 'brush3':
      return createRollerBrush()
    case 'brush4':
      return createMarkerBrush()
  }
}
