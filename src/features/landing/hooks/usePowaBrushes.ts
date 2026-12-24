// Exact reverse-engineered brush engines from powa.snp.agency/donate-&-create
// 1) WetPaintbrush: calligraphic angle + speed + pressure formula + rotated bristles stamp
// 2) Roller: 50 spring-physics particles cycling HSLA(275..282, 85%, 50%, 0.3)
// 3) Marker: smooth round ink stroke

export type PowaBrushId = 'wet' | 'roller' | 'marker'

export interface BrushOption {
  id: PowaBrushId
  label: string
}

export const POWA_BRUSH_OPTIONS: BrushOption[] = [
  { id: 'wet', label: 'WET BRUSH' },
  { id: 'roller', label: 'ROLLER' },
  { id: 'marker', label: 'MARKER' },
]

function createBristlesStamp(): HTMLCanvasElement {
  const stamp = document.createElement('canvas')
  stamp.width = 96
  stamp.height = 96
  const ctx = stamp.getContext('2d')
  if (!ctx) return stamp

  const cx = 48
  const cy = 48
  // Organic clustered bristle dots + micro-fibers matching POWA #a133ff
  for (let i = 0; i < 65; i++) {
    const angle = Math.random() * Math.PI * 2
    const dist = Math.pow(Math.random(), 0.72) * 38
    const r = 1.6 + Math.random() * 5.2
    ctx.globalAlpha = 0.14 + Math.random() * 0.36
    ctx.fillStyle = '#a133ff'
    ctx.beginPath()
    ctx.arc(cx + Math.cos(angle) * dist, cy + Math.sin(angle) * dist, r, 0, Math.PI * 2)
    ctx.fill()
  }

  for (let i = 0; i < 24; i++) {
    const angle = Math.random() * Math.PI * 2
    const inner = Math.random() * 14
    const outer = inner + 12 + Math.random() * 18
    ctx.globalAlpha = 0.18 + Math.random() * 0.28
    ctx.strokeStyle = '#a133ff'
    ctx.lineWidth = 1.2 + Math.random() * 2.2
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner)
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer)
    ctx.stroke()
  }
  return stamp
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

function randSigned() {
  return Math.random() * 2 - 1
}

interface SpringParticle {
  x: number
  y: number
  vx: number
  vy: number
  hue: number
  hueOffset: number
}

export function createPowaBrushEngine() {
  const bristlesStamp =
    typeof document !== 'undefined' ? createBristlesStamp() : null

  // Exact WetPaintbrush constants extracted from powa.snp.agency
  const pressureSensitivity = 4.749527410207946
  const speedSensitivity = 7.017958412098302
  const angleSensitivity = 21.325614366729678
  const calligAngle = 135
  const minSize = 1

  // Exact Roller 50-particle spring state
  const particles: SpringParticle[] = Array.from({ length: 50 }, () => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    hue: 278,
    hueOffset: Math.random() * 20,
  }))

  let isDown = false
  let smoothedDown = 0
  let pointerPos = { x: 0, y: 0 }
  let lastPos = { x: 0, y: 0 }
  let lastTime = 0

  const stampRotated = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
  ) => {
    if (!bristlesStamp) return
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(Math.random() * Math.PI * 2)
    ctx.drawImage(bristlesStamp, -size / 2, -size / 2, size, size)
    ctx.restore()
  }

  const startStroke = (
    ctx: CanvasRenderingContext2D,
    brush: PowaBrushId,
    x: number,
    y: number,
    weight: number,
    pressure: number,
    erase: boolean,
  ) => {
    isDown = true
    pointerPos = { x, y }
    lastPos = { x, y }
    lastTime = performance.now()
    const scale = weight / 14

    if (erase) {
      ctx.save()
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      ctx.arc(x, y, weight * 1.15, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      return
    }

    if (brush === 'roller') {
      smoothedDown = 0.25
      particles.forEach((p) => {
        p.x = x
        p.y = y
        p.vx = 15 * randSigned()
        p.vy = 15 * randSigned()
      })
      return
    }

    if (brush === 'marker') {
      ctx.save()
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#a133ff'
      ctx.beginPath()
      ctx.arc(x, y, weight * 0.65, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      return
    }

    // WetPaintbrush initial stamp
    const size = (minSize + pressureSensitivity * pressure + 12) * scale
    ctx.save()
    ctx.globalCompositeOperation = 'source-over'
    stampRotated(ctx, x, y, size)
    ctx.restore()
  }

  const moveStroke = (
    ctx: CanvasRenderingContext2D,
    brush: PowaBrushId,
    x: number,
    y: number,
    weight: number,
    pressure: number,
    erase: boolean,
  ) => {
    if (!isDown) return
    const now = performance.now()
    const dt = Math.max(8, now - lastTime)
    const dx = x - lastPos.x
    const dy = y - lastPos.y
    const dist = Math.hypot(dx, dy)
    const speed = (dist / dt) * 16.6
    const direction = Math.atan2(dy, dx)
    const scale = weight / 14
    pointerPos = { x, y }

    if (erase) {
      ctx.save()
      ctx.globalCompositeOperation = 'destination-out'
      ctx.strokeStyle = '#000'
      ctx.lineWidth = weight * 2.3
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(lastPos.x, lastPos.y)
      ctx.lineTo(x, y)
      ctx.stroke()
      ctx.restore()
      lastPos = { x, y }
      lastTime = now
      return
    }

    if (brush === 'marker') {
      ctx.save()
      ctx.globalCompositeOperation = 'source-over'
      ctx.strokeStyle = '#a133ff'
      ctx.globalAlpha = 0.94
      ctx.lineWidth = weight * 1.3
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(lastPos.x, lastPos.y)
      ctx.lineTo(x, y)
      ctx.stroke()
      ctx.restore()
      lastPos = { x, y }
      lastTime = now
      return
    }

    if (brush === 'wet') {
      // Exact POWA WetPaintbrush formula
      const c = Math.max(
        0,
        (speedSensitivity * speed) / (speed + 300) +
          pressureSensitivity * pressure +
          angleSensitivity * (0.5 * Math.cos(Math.PI - direction + calligAngle) + 0.5),
      )
      const size = (minSize + c) * scale * 1.45
      const steps = Math.max(1, Math.ceil(dist / 3.5))
      ctx.save()
      ctx.globalCompositeOperation = 'source-over'
      for (let i = 1; i <= steps; i++) {
        const t = i / steps
        stampRotated(ctx, lastPos.x + dx * t, lastPos.y + dy * t, size)
      }
      ctx.restore()
    }

    lastPos = { x, y }
    lastTime = now
  }

  // Called per frame by gsap.ticker when roller brush is active
  const tickRoller = (
    ctx: CanvasRenderingContext2D,
    weight: number,
    active: boolean,
  ) => {
    if (!active) return
    const targetDown = isDown ? 1 : 0
    smoothedDown += (targetDown - smoothedDown) * 0.2
    if (smoothedDown < 0.02) return

    const scale = weight / 18
    ctx.save()
    ctx.globalCompositeOperation = 'source-over'
    ctx.lineCap = 'round'

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]
      const dist = Math.hypot(p.x - pointerPos.x, p.y - pointerPos.y)
      const frac = i / particles.length
      const cx = p.x + frac * p.vx
      const cy = p.y + frac * p.vy
      const targetHue = p.hueOffset + (360 * Math.atan2(cx, cy)) / Math.PI
      p.hue += (targetHue - p.hue) * (frac / 2 + 0.5) * 0.2
      const h = clamp(180 + p.hue, 275, 282)

      ctx.strokeStyle = `hsla(${h}, 85%, 50%, 0.3)`
      ctx.globalAlpha = smoothedDown * Math.min(dist / 50, 1)
      ctx.lineWidth = Math.max(1.5, 20 * smoothedDown * scale)
      ctx.beginPath()
      ctx.moveTo(p.x + p.vx * (0.5 - frac), p.y + p.vy * (0.5 - frac))

      p.vx += (pointerPos.x - p.x + 15 * randSigned()) / 2
      p.vy += (pointerPos.y - p.y + 15 * randSigned()) / 2
      p.vx *= Math.min(dist / 50, 1)
      p.vy *= Math.min(dist / 50, 1)
      p.x += p.vx
      p.y += p.vy
      p.vx *= 0.6
      p.vy *= 0.6

      ctx.lineTo(p.x + p.vx * frac, p.y + p.vy * frac)
      ctx.stroke()
    }
    ctx.restore()
  }

  const endStroke = () => {
    isDown = false
  }

  return { startStroke, moveStroke, tickRoller, endStroke }
}
