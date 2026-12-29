import gsap from 'gsap'
import { Show, createSignal, onCleanup, onMount } from 'solid-js'
import '../styles/iso-panel.css'

interface IsoEngine {
  v: {
    add: (a: number[], b: number[]) => number[]
    sub: (a: number[], b: number[]) => number[]
    mul: (a: number[], s: number) => number[]
    dot: (a: number[], b: number[]) => number
    cross: (a: number[], b: number[]) => number[]
    norm: (a: number[]) => number[]
    rot: (p: number[], k: number[], a: number) => number[]
  }
  projector: (origin: number[], ex: number[], ey: number[]) => ((p: number[]) => number[]) & {
    V: number[]
    ex: number[]
    ey: number[]
    o: number[]
  }
  pathOf: (pts: number[][], close?: boolean) => string
  ring: (c: number[], a: number[], b: number[], r: number, seg?: number) => number[][]
  hull: (pts: number[][]) => number[][]
  el: (tag: string, attrs: Record<string, string | number>, parent?: Element) => SVGElement
  fit: (svg: SVGSVGElement) => () => void
  shutterClock: () => { dt: number; fixed: boolean; tick: () => number }
  MB: { enabled: boolean; shutter: number }
  echo: <T extends object>(
    parent: Element,
    makeCopy: (g: SVGGElement, i: number) => T,
    opts?: { shutter?: number; spacing?: number; copies?: number },
  ) => {
    open: () => number
    paint: (drawAt: (handle: T, u: number) => void, streak: number) => number
  }
  travel: (a: number[][], b: number[][], pxPerUnit: number) => number
}

function clipZ(poly: number[][], zMin: number): number[][] {
  if (!poly.length) return []
  const out: number[][] = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    const inA = a[2] >= zMin
    const inB = b[2] >= zMin
    if (inA && inB) {
      out.push(b)
    } else if (inA && !inB) {
      const t = (zMin - a[2]) / (b[2] - a[2] || 1e-6)
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, zMin])
    } else if (!inA && inB) {
      const t = (zMin - a[2]) / (b[2] - a[2] || 1e-6)
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, zMin])
      out.push(b)
    }
  }
  return out
}

const LOCKED_CFG = {
  moneyAngle: -180,
  moneyCount: 5,
  moneyArcHeight: 120,
  dropSpread: 100,
  dropHeight: 72,
  loopDuration: 4,
  scale: 1,
  offsetX: 0,
  offsetY: 0,
}

export function MedisIsometricMotion() {
  const [hudOpen, setHudOpen] = createSignal(true)
  const [copied, setCopied] = createSignal(false)
  const [cfg, setCfg] = createSignal({ ...LOCKED_CFG })

  let svgEl: SVGSVGElement | undefined
  let figureEl: HTMLElement | undefined
  let rebuildTimeline: (() => void) | undefined

  const updateCfg = <K extends keyof typeof LOCKED_CFG>(key: K, val: number, rebuild = false) => {
    setCfg((prev) => ({ ...prev, [key]: val }))
    if (rebuild) rebuildTimeline?.()
  }

  const copyConfig = async () => {
    if (typeof navigator === 'undefined') return
    await navigator.clipboard.writeText(JSON.stringify(cfg(), null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 1400)
  }

  const resetConfig = () => {
    setCfg({ ...LOCKED_CFG })
    rebuildTimeline?.()
  }

  onMount(async () => {
    if (typeof window === 'undefined' || !svgEl || !figureEl) return

    await import('../lib/iso-engine.js')
    const iso = (window as unknown as { ISO?: IsoEngine }).ISO
    if (!iso) return

    const { v, projector, pathOf, ring, hull, el, shutterClock, travel } = iso
    const svg = svgEl
    svg.innerHTML = ''

    const P = projector([100, 250], [0.894, 0.447], [0.894, -0.447])
    const clock = shutterClock()

    const BX0 = 56
    const BX1 = 140
    const BY0 = 24
    const BY1 = 100
    const BZ0 = 0
    const BZ1 = 44
    const BCX = (BX0 + BX1) / 2
    const BCY = (BY0 + BY1) / 2

    const gShadowBox = el('g', {}, svg)
    const gBack = el('g', {}, svg)
    const gShadows = el('g', {}, svg)
    const gInside = el('g', {}, svg)
    const gFront = el('g', {}, svg)
    const gOutside = el('g', {}, svg)

    // Soft diffused ground shadow (stays grounded while box recoils)
    el(
      'path',
      {
        d: pathOf(
          [
            [BX0, BY0, 0],
            [BX1, BY0, 0],
            [BX1, BY1, 0],
            [BX0, BY1, 0],
          ]
            .map(P)
            .map((p) => [p[0] - 8, p[1] + 9]),
        ),
        class: 'ink',
      },
      gShadowBox,
    )

    // Open cardboard box back & left flaps, inner walls, and cavity
    el('path', { d: pathOf([[BX0, BY1, BZ1], [BX1, BY1, BZ1], [BX1, BY1 + 16, BZ1 + 12], [BX0, BY1 + 16, BZ1 + 12]].map(P)), class: 'o g2' }, gBack)
    el('path', { d: pathOf([[BX0, BY0, BZ1], [BX0, BY1, BZ1], [BX0 - 16, BY1, BZ1 + 10], [BX0 - 16, BY0, BZ1 + 10]].map(P)), class: 'o g1' }, gBack)
    el('path', { d: pathOf([[BX0 + 4, BY1 - 4, BZ1], [BX1 - 4, BY1 - 4, BZ1], [BX1 - 4, BY1 - 4, BZ0 + 8], [BX0 + 4, BY1 - 4, BZ0 + 8]].map(P)), class: 'o g2' }, gBack)
    el('path', { d: pathOf([[BX0 + 4, BY0 + 4, BZ1], [BX0 + 4, BY1 - 4, BZ1], [BX0 + 4, BY1 - 4, BZ0 + 8], [BX0 + 4, BY0 + 4, BZ0 + 8]].map(P)), class: 'o g3' }, gBack)
    el('path', { d: pathOf([[BX0 + 4, BY0 + 4, BZ1 - 4], [BX1 - 4, BY0 + 4, BZ1 - 4], [BX1 - 4, BY1 - 4, BZ1 - 4], [BX0 + 4, BY1 - 4, BZ1 - 4]].map(P)), class: 'hole' }, gBack)

    // Front & right outer walls + folded flaps + medical cross
    el('path', { d: pathOf([[BX0, BY0, BZ1], [BX1, BY0, BZ1], [BX1, BY0, BZ0], [BX0, BY0, BZ0]].map(P)), class: 'o g1' }, gFront)
    el('path', { d: pathOf([[BX1, BY0, BZ1], [BX1, BY1, BZ1], [BX1, BY1, BZ0], [BX1, BY0, BZ0]].map(P)), class: 'o g2' }, gFront)
    el('path', { d: pathOf([[BX0, BY0, BZ1], [BX1, BY0, BZ1], [BX1, BY0 - 14, BZ1 - 8], [BX0, BY0 - 14, BZ1 - 8]].map(P)), class: 'o paper' }, gFront)
    el('path', { d: pathOf([[BX1, BY0, BZ1], [BX1, BY1, BZ1], [BX1 + 14, BY1, BZ1 - 8], [BX1 + 14, BY0, BZ1 - 8]].map(P)), class: 'o paper' }, gFront)

    const cz = 20
    el('path', { d: pathOf([[BCX - 11, BY0, cz + 3.5], [BCX + 11, BY0, cz + 3.5], [BCX + 11, BY0, cz - 3.5], [BCX - 11, BY0, cz - 3.5]].map(P)), class: 'k med' }, gFront)
    el('path', { d: pathOf([[BCX - 3.5, BY0, cz + 11], [BCX + 3.5, BY0, cz + 11], [BCX + 3.5, BY0, cz - 11], [BCX - 3.5, BY0, cz - 11]].map(P)), class: 'k med' }, gFront)

    const fxNotes = Array.from({ length: 5 }, () =>
      iso.echo(
        el('g', {}, gInside),
        (g) => ({
          body: el('path', { class: 'o cash-soft' }, g),
          band: el('path', { class: 'k cash' }, g),
          seal: el('path', { class: 'k paper' }, g),
        }),
        { shutter: 95, spacing: 2 },
      ),
    )

    const shStretcher = el('path', { class: 'cast', opacity: '0' }, gShadows)
    const shOxy = el('path', { class: 'cast', opacity: '0' }, gShadows)
    const shKit = el('path', { class: 'cast', opacity: '0' }, gShadows)

    const fxStretcher = iso.echo(
      el('g', {}, gOutside),
      (g) => ({
        rails: el('path', { class: 'o g3' }, g),
        bedTop: el('path', { class: 'o med-soft' }, g),
        bedFront: el('path', { class: 'o paper' }, g),
        bedRight: el('path', { class: 'o g1' }, g),
        straps: el('path', { class: 'k med' }, g),
      }),
      { shutter: 90, spacing: 2 },
    )

    const fxOxy = iso.echo(
      el('g', {}, gOutside),
      (g) => ({
        trolley: el('path', { class: 'o g2' }, g),
        wheels: el('path', { class: 'k wheel' }, g),
        grip: el('path', { class: 'o wheel' }, g),
        sil: el('path', { class: 'o paper' }, g),
        shoulder: el('path', { class: 'o g1' }, g),
        valve: el('path', { class: 'o paper' }, g),
        humidifier: el('path', { class: 'k oxy-soft' }, g),
        gauge: el('path', { class: 'k oxy' }, g),
        knob: el('path', { class: 'k med' }, g),
      }),
      { shutter: 90, spacing: 2 },
    )

    const fxKit = iso.echo(
      el('g', {}, gOutside),
      (g) => ({
        top: el('path', { class: 'o paper' }, g),
        front: el('path', { class: 'o g1' }, g),
        right: el('path', { class: 'o g2' }, g),
        handle: el('path', { class: 'o g3' }, g),
        cross: el('path', { class: 'k med' }, g),
      }),
      { shutter: 90, spacing: 2 },
    )

    const easeIn = gsap.parseEase('power1.inOut')
    const easeBounce = gsap.parseEase('bounce.out')
    const easeBackIn = gsap.parseEase('power2.in')

    function moneyPose(t: number, idx: number) {
      const cur = cfg()
      if (idx >= cur.moneyCount) return { x: BCX, y: BCY, z: 20, angle: 0, visible: false }
      const L = cur.loopDuration
      const p = (((t % L) + L) % L) / L
      const start = idx * 0.055
      const dur = 0.28
      if (p < start || p > start + dur) return { x: BCX, y: BCY, z: 20, angle: 0, visible: false }
      const u = easeIn((p - start) / dur)
      const rad = ((cur.moneyAngle + (idx - (cur.moneyCount - 1) / 2) * 14) * Math.PI) / 180
      const sx = BCX + Math.cos(rad) * 135
      const sy = BCY + Math.sin(rad) * 135
      return {
        x: sx + (BCX - sx) * u,
        y: sy + (BCY - sy) * u,
        z: 82 * (1 - u) + 32 * u + 4 * cur.moneyArcHeight * u * (1 - u),
        angle: -0.4 + 2.4 * u + idx * 0.4,
        visible: true,
      }
    }

    function dropPose(t: number, targetDx: number, targetDy: number, delay: number) {
      const cur = cfg()
      const L = cur.loopDuration
      const p = (((t % L) + L) % L) / L
      const tStart = 0.36 + delay
      const tLand = tStart + 0.3
      const tHold = 0.84
      if (p < tStart) return { x: BCX - 14, y: BCY - 10, z: -80, outside: false, shadowOp: 0 }
      const tx = BCX + targetDx * (cur.dropSpread / 66)
      const ty = BCY + targetDy * (cur.dropSpread / 66)
      if (p < tLand) {
        const u = (p - tStart) / (tLand - tStart)
        const x = BCX - 14 + (tx - (BCX - 14)) * Math.min(1, u * 1.15)
        const y = BCY - 10 + (ty - (BCY - 10)) * Math.min(1, u * 1.15)
        const z =
          u < 0.45
            ? BZ1 - 12 + (cur.dropHeight + 12) * Math.sin((u / 0.45) * (Math.PI / 2))
            : (BZ1 + cur.dropHeight) * (1 - easeBounce((u - 0.45) / 0.55))
        return { x, y, z, outside: z > BZ1 - 4 || u > 0.32, shadowOp: u > 0.35 ? 0.55 : 0 }
      }
      if (p < tHold) return { x: tx, y: ty, z: 0, outside: true, shadowOp: 0.75 }
      const u = easeBackIn((p - tHold) / (1 - tHold))
      return {
        x: tx + (BCX - 14 - tx) * u,
        y: ty + (BCY - 10 - ty) * u,
        z: 4 * 52 * u * (1 - u) - 65 * u * u,
        outside: true,
        shadowOp: Math.max(0, 0.75 * (1 - u * 1.5)),
      }
    }

    function drawBanknote(
      L: { body: SVGElement; band: SVGElement; seal: SVGElement },
      pos: ReturnType<typeof moneyPose>,
      angle: number,
      zClip: number,
    ) {
      if (!pos.visible) {
        L.body.setAttribute('d', '')
        L.band.setAttribute('d', '')
        L.seal.setAttribute('d', '')
        return
      }
      const W = 36
      const D = 19
      const rot = (pt: number[]) => {
        const r = v.rot(pt, [0.3, 1, 0.25], angle)
        return [pos.x + r[0], pos.y + r[1], pos.z + r[2]]
      }
      const quad = clipZ([rot([-W / 2, -D / 2, 0]), rot([W / 2, -D / 2, 0]), rot([W / 2, D / 2, 0]), rot([-W / 2, D / 2, 0])], zClip)
      const band = clipZ([rot([-7, -D / 2, 0.2]), rot([7, -D / 2, 0.2]), rot([7, D / 2, 0.2]), rot([-7, D / 2, 0.2])], zClip)
      const seal = clipZ([rot([-3, -3, 0.4]), rot([3, -3, 0.4]), rot([3, 3, 0.4]), rot([-3, 3, 0.4])], zClip)
      L.body.setAttribute('d', quad.length >= 3 ? pathOf(quad.map(P)) : '')
      L.band.setAttribute('d', band.length >= 3 ? pathOf(band.map(P)) : '')
      L.seal.setAttribute('d', seal.length >= 3 ? pathOf(seal.map(P)) : '')
    }

    function drawStretcher(
      L: { rails: SVGElement; bedTop: SVGElement; bedFront: SVGElement; bedRight: SVGElement; straps: SVGElement },
      x: number,
      y: number,
      z: number,
      zClip: number,
    ) {
      if (z < -40) {
        L.rails.setAttribute('d', '')
        L.bedTop.setAttribute('d', '')
        L.bedFront.setAttribute('d', '')
        L.bedRight.setAttribute('d', '')
        L.straps.setAttribute('d', '')
        return
      }
      const W = 56
      const D = 26
      const H = 9
      const legH = 7
      const pts = [
        clipZ([[x + 6, y + 2, z], [x + 6, y + 2, z + legH]], zClip),
        clipZ([[x + W - 6, y + 2, z], [x + W - 6, y + 2, z + legH]], zClip),
        clipZ([[x + W - 6, y + D - 2, z], [x + W - 6, y + D - 2, z + legH]], zClip),
        clipZ([[x - 8, y + 5, z + legH + 4], [x, y + 5, z + legH + 4]], zClip),
        clipZ([[x - 8, y + D - 5, z + legH + 4], [x, y + D - 5, z + legH + 4]], zClip),
        clipZ([[x + W, y + 5, z + legH + 4], [x + W + 8, y + 5, z + legH + 4]], zClip),
        clipZ([[x + W, y + D - 5, z + legH + 4], [x + W + 8, y + D - 5, z + legH + 4]], zClip),
      ]
        .filter((p) => p.length >= 2)
        .map((p) => pathOf(p.map(P), false))
      L.rails.setAttribute('d', pts.join(' '))
      const z0 = z + legH
      const z1 = z0 + H
      const fT = clipZ([[x, y, z1], [x + W, y, z1], [x + W, y + D, z1], [x, y + D, z1]], zClip)
      const fF = clipZ([[x, y, z1], [x + W, y, z1], [x + W, y, z0], [x, y, z0]], zClip)
      const fR = clipZ([[x + W, y, z1], [x + W, y + D, z1], [x + W, y + D, z0], [x + W, y, z0]], zClip)
      L.bedTop.setAttribute('d', fT.length >= 3 ? pathOf(fT.map(P)) : '')
      L.bedFront.setAttribute('d', fF.length >= 3 ? pathOf(fF.map(P)) : '')
      L.bedRight.setAttribute('d', fR.length >= 3 ? pathOf(fR.map(P)) : '')
      const s1 = clipZ([[x + 16, y, z1], [x + 21, y, z1], [x + 21, y + D, z1], [x + 16, y + D, z1]], zClip)
      const s2 = clipZ([[x + 36, y, z1], [x + 41, y, z1], [x + 41, y + D, z1], [x + 36, y + D, z1]], zClip)
      L.straps.setAttribute('d', [s1, s2].filter((s) => s.length >= 3).map((s) => pathOf(s.map(P))).join(' '))
    }

    function drawOxygen(
      L: {
        trolley: SVGElement
        wheels: SVGElement
        grip: SVGElement
        sil: SVGElement
        shoulder: SVGElement
        valve: SVGElement
        humidifier: SVGElement
        gauge: SVGElement
        knob: SVGElement
      },
      cx: number,
      cy: number,
      z: number,
      zClip: number,
    ) {
      if (z < -75) {
        L.trolley.setAttribute('d', '')
        L.wheels.setAttribute('d', '')
        L.grip.setAttribute('d', '')
        L.sil.setAttribute('d', '')
        L.shoulder.setAttribute('d', '')
        L.valve.setAttribute('d', '')
        L.humidifier.setAttribute('d', '')
        L.gauge.setAttribute('d', '')
        L.knob.setAttribute('d', '')
        return
      }
      const R = 13
      const H = 52
      const baseRing = clipZ(ring([cx, cy, z + 4], [1, 0, 0], [0, 1, 0], R + 3.5, 18), zClip)
      const pole = clipZ([[cx + 12, cy + 8, z + 4], [cx + 12, cy + 8, z + H + 32]], zClip)
      const handleTip = clipZ([[cx + 12, cy + 8, z + H + 32], [cx + 16, cy + 12, z + H + 40]], zClip)
      const frontLeg = clipZ([[cx - 10, cy - 8, z + 4], [cx - 10, cy - 8, z]], zClip)
      L.trolley.setAttribute(
        'd',
        [
          baseRing.length >= 3 ? pathOf(baseRing.map(P)) : '',
          pole.length >= 2 ? pathOf(pole.map(P), false) : '',
          frontLeg.length >= 2 ? pathOf(frontLeg.map(P), false) : '',
        ]
          .filter(Boolean)
          .join(' '),
      )
      L.grip.setAttribute('d', handleTip.length >= 2 ? pathOf(handleTip.map(P), false) : '')
      const w1 = clipZ(ring([cx + 14, cy + 4, z + 5], [1, 0, 0], [0, 0, 1], 5.5, 14), zClip)
      const w2 = clipZ(ring([cx + 8, cy + 13, z + 5], [1, 0, 0], [0, 0, 1], 5.5, 14), zClip)
      L.wheels.setAttribute('d', [w1, w2].filter((w) => w.length >= 3).map((w) => pathOf(w.map(P))).join(' '))

      const bot = clipZ(ring([cx, cy, z + 5], [1, 0, 0], [0, 1, 0], R, 24), zClip)
      const mid = clipZ(ring([cx, cy, z + H - 8], [1, 0, 0], [0, 1, 0], R, 24), zClip)
      const neck = clipZ(ring([cx, cy, z + H + 4], [1, 0, 0], [0, 1, 0], 6.5, 16), zClip)
      if (bot.length < 3 || mid.length < 3 || neck.length < 3) {
        L.sil.setAttribute('d', '')
        L.shoulder.setAttribute('d', '')
        L.valve.setAttribute('d', '')
        L.humidifier.setAttribute('d', '')
        L.gauge.setAttribute('d', '')
        L.knob.setAttribute('d', '')
        return
      }
      L.sil.setAttribute('d', pathOf(hull([...bot.map(P), ...mid.map(P)])))
      L.shoulder.setAttribute('d', pathOf(hull([...mid.map(P), ...neck.map(P)])))
      const vBot = clipZ(ring([cx, cy, z + H + 4], [1, 0, 0], [0, 1, 0], 5.5, 14), zClip)
      const vTop = clipZ(ring([cx, cy, z + H + 16], [1, 0, 0], [0, 1, 0], 5.5, 14), zClip)
      L.valve.setAttribute('d', vBot.length >= 3 && vTop.length >= 3 ? pathOf(hull([...vBot.map(P), ...vTop.map(P)])) : '')
      const hBot = clipZ(ring([cx - 17, cy - 4, z + H - 14], [1, 0, 0], [0, 1, 0], 5, 14), zClip)
      const hTop = clipZ(ring([cx - 17, cy - 4, z + H + 2], [1, 0, 0], [0, 1, 0], 5, 14), zClip)
      L.humidifier.setAttribute('d', hBot.length >= 3 && hTop.length >= 3 ? pathOf(hull([...hBot.map(P), ...hTop.map(P)])) : '')
      const gPts = clipZ(ring([cx - 14, cy - 2, z + H + 14], [1, 0, 0], [0, 0, 1], 4.5, 14), zClip)
      L.gauge.setAttribute('d', gPts.length >= 3 ? pathOf(gPts.map(P)) : '')
      const kPts = clipZ(ring([cx - 10, cy - 6, z + H + 7], [1, 0, 0], [0, 0, 1], 3.2, 12), zClip)
      L.knob.setAttribute('d', kPts.length >= 3 ? pathOf(kPts.map(P)) : '')
    }

    function drawMedKit(
      L: { top: SVGElement; front: SVGElement; right: SVGElement; handle: SVGElement; cross: SVGElement },
      x: number,
      y: number,
      z: number,
      zClip: number,
    ) {
      if (z < -40) {
        L.top.setAttribute('d', '')
        L.front.setAttribute('d', '')
        L.right.setAttribute('d', '')
        L.handle.setAttribute('d', '')
        L.cross.setAttribute('d', '')
        return
      }
      const W = 38
      const D = 28
      const H = 24
      const x1 = x + W
      const y1 = y + D
      const z1 = z + H
      const fT = clipZ([[x, y, z1], [x1, y, z1], [x1, y1, z1], [x, y1, z1]], zClip)
      const fF = clipZ([[x, y, z1], [x1, y, z1], [x1, y, z], [x, y, z]], zClip)
      const fR = clipZ([[x1, y, z1], [x1, y1, z1], [x1, y1, z], [x1, y, z]], zClip)
      L.top.setAttribute('d', fT.length >= 3 ? pathOf(fT.map(P)) : '')
      L.front.setAttribute('d', fF.length >= 3 ? pathOf(fF.map(P)) : '')
      L.right.setAttribute('d', fR.length >= 3 ? pathOf(fR.map(P)) : '')
      const h1 = clipZ([[x + 11, y + 14, z1], [x + 11, y + 14, z1 + 7], [x + 27, y + 14, z1 + 7], [x + 27, y + 14, z1]], zClip)
      L.handle.setAttribute('d', h1.length >= 3 ? pathOf(h1.map(P), false) : '')
      const cx = x + W / 2
      const cz2 = z + H / 2
      const c1 = clipZ([[cx - 8, y, cz2 + 2.8], [cx + 8, y, cz2 + 2.8], [cx + 8, y, cz2 - 2.8], [cx - 8, y, cz2 - 2.8]], zClip)
      const c2 = clipZ([[cx - 2.8, y, cz2 + 8], [cx + 2.8, y, cz2 + 8], [cx + 2.8, y, cz2 - 8], [cx - 2.8, y, cz2 - 8]], zClip)
      L.cross.setAttribute('d', [c1, c2].filter((c) => c.length >= 3).map((c) => pathOf(c.map(P))).join(' '))
    }

    function updateShadow(elPath: SVGElement, x: number, y: number, w: number, d: number, op: number) {
      if (op <= 0.01) {
        elPath.setAttribute('opacity', '0')
        return
      }
      elPath.setAttribute('opacity', op.toFixed(2))
      elPath.setAttribute(
        'd',
        pathOf([[x, y, 0], [x + w, y, 0], [x + w, y + d, 0], [x, y + d, 0]].map(P).map((p) => [p[0] - 5, p[1] + 6])),
      )
    }

    function render(t: number) {
      clock.tick()
      const ppu = (svg as unknown as { __k?: number }).__k || 1
      const L = cfg().loopDuration
      const p = (((t % L) + L) % L) / L

      // Subtle box recoil when money lands (0.15..0.38) and when alkes pop out (0.38..0.58)
      let boxBounceY = 0
      if (p >= 0.14 && p < 0.36) {
        boxBounceY = 2.4 * Math.abs(Math.sin(((p - 0.14) / 0.22) * Math.PI * 2.5))
      } else if (p >= 0.38 && p < 0.56) {
        boxBounceY = -2.2 * Math.sin(((p - 0.38) / 0.18) * Math.PI)
      }
      const boxTx = `translate(0, ${boxBounceY.toFixed(2)})`
      gBack.setAttribute('transform', boxTx)
      gFront.setAttribute('transform', boxTx)

      for (let i = 0; i < 5; i++) {
        const fx = fxNotes[i]
        const win = fx.open() * clock.dt
        const a = moneyPose(t - win / 2, i)
        const b = moneyPose(t + win / 2, i)
        const streak = win && a.visible && b.visible ? travel([P([a.x, a.y, a.z])], [P([b.x, b.y, b.z])], ppu) : 0
        fx.paint((hand, u) => {
          const st = moneyPose(t + u * win, i)
          drawBanknote(hand, st, st.angle, BZ1 - 4)
        }, streak)
      }

      const winD = fxOxy.open() * clock.dt
      const mPose = (tt: number) => dropPose(tt, -82, -26, 0.0)
      const oPose = (tt: number) => dropPose(tt, 14, -84, 0.07)
      const kPose = (tt: number) => dropPose(tt, 74, -18, 0.14)

      const mp = mPose(t)
      const op = oPose(t)
      const kp = kPose(t)
      updateShadow(shStretcher, mp.x, mp.y, 56, 26, mp.shadowOp)
      updateShadow(shOxy, op.x - 14, op.y - 14, 28, 28, op.shadowOp)
      updateShadow(shKit, kp.x, kp.y, 38, 28, kp.shadowOp)

      const sM = winD ? travel([P([mPose(t - winD / 2).x, mPose(t - winD / 2).y, mPose(t - winD / 2).z])], [P([mPose(t + winD / 2).x, mPose(t + winD / 2).y, mPose(t + winD / 2).z])], ppu) : 0
      const sO = winD ? travel([P([oPose(t - winD / 2).x, oPose(t - winD / 2).y, oPose(t - winD / 2).z])], [P([oPose(t + winD / 2).x, oPose(t + winD / 2).y, oPose(t + winD / 2).z])], ppu) : 0
      const sK = winD ? travel([P([kPose(t - winD / 2).x, kPose(t - winD / 2).y, kPose(t - winD / 2).z])], [P([kPose(t + winD / 2).x, kPose(t + winD / 2).y, kPose(t + winD / 2).z])], ppu) : 0

      fxStretcher.paint((hand, u) => {
        const s = mPose(t + u * winD)
        drawStretcher(hand, s.x, s.y, s.z, s.outside ? -10 : BZ1 - 2)
      }, sM)
      fxOxy.paint((hand, u) => {
        const s = oPose(t + u * winD)
        drawOxygen(hand, s.x, s.y, s.z, s.outside ? -10 : BZ1 - 2)
      }, sO)
      fxKit.paint((hand, u) => {
        const s = kPose(t + u * winD)
        drawMedKit(hand, s.x, s.y, s.z, s.outside ? -10 : BZ1 - 2)
      }, sK)
    }

    let tl = gsap.timeline({
      repeat: -1,
      onUpdate: () => render(tl.time()),
    })
    tl.set({}, {}, cfg().loopDuration)

    rebuildTimeline = () => {
      const paused = tl.paused()
      tl.kill()
      tl = gsap.timeline({
        repeat: -1,
        onUpdate: () => render(tl.time()),
      })
      tl.set({}, {}, cfg().loopDuration)
      if (paused) tl.pause()
    }

    const cleanupFit = iso.fit(svg)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      iso.MB.enabled = false
      tl.pause()
      tl.time(2.85)
      render(2.85)
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (reduced) return
        const inView = entries[entries.length - 1]?.isIntersecting
        if (inView) tl.play()
        else tl.pause()
      },
      { threshold: 0.1 },
    )
    io.observe(figureEl)

    onCleanup(() => {
      io.disconnect()
      tl.kill()
      cleanupFit()
    })
  })

  return (
    <>
      <figure
        ref={figureEl}
        style={{
          transform: `translate(${cfg().offsetX}px, ${cfg().offsetY}px) scale(${cfg().scale})`,
        }}
        class="iso-panel w-[320px] sm:w-[400px] aspect-square mx-auto relative z-[2] origin-center transition-transform duration-150 ease-out overflow-visible"
      >
        <svg
          ref={svgEl}
          viewBox="0 0 380 380"
          class="overflow-visible"
          role="img"
          aria-label="Animasi isometrik lima uang masuk kardus lalu keluar tandu, tabung oksigen troli, dan kotak P3K"
        />
      </figure>

      {/* Floating Calibration HUD */}
      <div class="fixed bottom-4 right-4 z-50 text-left">
        <Show
          when={hudOpen()}
          fallback={
            <button
              type="button"
              onClick={() => setHudOpen(true)}
              class="rounded-full bg-[#111412] text-white px-4 py-2 text-[12px] font-semibold shadow-lg cursor-pointer hover:brightness-110 active:scale-95 transition-transform"
            >
              Kalibrasi Motion
            </button>
          }
        >
          <div class="w-[270px] rounded-[18px] bg-white/95 backdrop-blur-md border border-black/10 p-4 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.20)] text-[12px] text-[#111111]">
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="font-bold text-[12.5px]">Kalibrasi Motion</span>
              <div class="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={resetConfig}
                  class="rounded-full bg-[#f4f2ee] px-2.5 py-1 text-[10.5px] font-semibold hover:bg-[#e7e4de] cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setHudOpen(false)}
                  aria-label="Tutup HUD kalibrasi"
                  class="rounded-full bg-[#f4f2ee] w-6 h-6 grid place-items-center text-[12px] font-bold hover:bg-[#e7e4de] cursor-pointer"
                >
                  &times;
                </button>
              </div>
            </div>

            <div class="space-y-2.5">
              <label class="block">
                <div class="flex justify-between font-semibold mb-0.5">
                  <span>Money Angle</span>
                  <span class="text-[#045d36] tabular-nums">{cfg().moneyAngle}°</span>
                </div>
                <input
                  type="range"
                  min="-180"
                  max="180"
                  step="5"
                  value={cfg().moneyAngle}
                  onInput={(e) => updateCfg('moneyAngle', Number(e.currentTarget.value))}
                  class="w-full accent-[#045d36] cursor-pointer"
                />
              </label>

              <label class="block">
                <div class="flex justify-between font-semibold mb-0.5">
                  <span>Jumlah Uang</span>
                  <span class="text-[#045d36] tabular-nums">{cfg().moneyCount}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={cfg().moneyCount}
                  onInput={(e) => updateCfg('moneyCount', Number(e.currentTarget.value))}
                  class="w-full accent-[#045d36] cursor-pointer"
                />
              </label>

              <label class="block">
                <div class="flex justify-between font-semibold mb-0.5">
                  <span>Busur Uang</span>
                  <span class="text-[#045d36] tabular-nums">{cfg().moneyArcHeight}</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="140"
                  step="4"
                  value={cfg().moneyArcHeight}
                  onInput={(e) => updateCfg('moneyArcHeight', Number(e.currentTarget.value))}
                  class="w-full accent-[#045d36] cursor-pointer"
                />
              </label>

              <label class="block">
                <div class="flex justify-between font-semibold mb-0.5">
                  <span>Jarak Drop</span>
                  <span class="text-[#045d36] tabular-nums">{cfg().dropSpread}</span>
                </div>
                <input
                  type="range"
                  min="24"
                  max="120"
                  step="2"
                  value={cfg().dropSpread}
                  onInput={(e) => updateCfg('dropSpread', Number(e.currentTarget.value))}
                  class="w-full accent-[#045d36] cursor-pointer"
                />
              </label>

              <label class="block">
                <div class="flex justify-between font-semibold mb-0.5">
                  <span>Tinggi Drop</span>
                  <span class="text-[#045d36] tabular-nums">{cfg().dropHeight}</span>
                </div>
                <input
                  type="range"
                  min="24"
                  max="110"
                  step="4"
                  value={cfg().dropHeight}
                  onInput={(e) => updateCfg('dropHeight', Number(e.currentTarget.value))}
                  class="w-full accent-[#045d36] cursor-pointer"
                />
              </label>

              <label class="block">
                <div class="flex justify-between font-semibold mb-0.5">
                  <span>Durasi Loop</span>
                  <span class="text-[#045d36] tabular-nums">{cfg().loopDuration.toFixed(1)}s</span>
                </div>
                <input
                  type="range"
                  min="2.2"
                  max="5.2"
                  step="0.2"
                  value={cfg().loopDuration}
                  onInput={(e) => updateCfg('loopDuration', Number(e.currentTarget.value), true)}
                  class="w-full accent-[#045d36] cursor-pointer"
                />
              </label>

              <label class="block">
                <div class="flex justify-between font-semibold mb-0.5">
                  <span>Size / Scale</span>
                  <span class="text-[#045d36] tabular-nums">{cfg().scale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.6"
                  max="1.8"
                  step="0.05"
                  value={cfg().scale}
                  onInput={(e) => updateCfg('scale', Number(e.currentTarget.value))}
                  class="w-full accent-[#045d36] cursor-pointer"
                />
              </label>

              <div class="grid grid-cols-2 gap-2">
                <label class="block">
                  <div class="flex justify-between font-semibold mb-0.5">
                    <span>Posisi X</span>
                    <span class="text-[#045d36] tabular-nums">{cfg().offsetX}px</span>
                  </div>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    step="4"
                    value={cfg().offsetX}
                    onInput={(e) => updateCfg('offsetX', Number(e.currentTarget.value))}
                    class="w-full accent-[#045d36] cursor-pointer"
                  />
                </label>

                <label class="block">
                  <div class="flex justify-between font-semibold mb-0.5">
                    <span>Posisi Y</span>
                    <span class="text-[#045d36] tabular-nums">{cfg().offsetY}px</span>
                  </div>
                  <input
                    type="range"
                    min="-180"
                    max="180"
                    step="4"
                    value={cfg().offsetY}
                    onInput={(e) => updateCfg('offsetY', Number(e.currentTarget.value))}
                    class="w-full accent-[#045d36] cursor-pointer"
                  />
                </label>
              </div>
            </div>

            <button
              type="button"
              onClick={copyConfig}
              class="mt-3 w-full h-9 rounded-full bg-[#111412] text-white text-[12px] font-bold cursor-pointer hover:brightness-110 active:scale-[0.97] transition-transform"
            >
              {copied() ? 'Config Tersalin!' : 'Copy Config Motion'}
            </button>
          </div>
        </Show>
      </div>
    </>
  )
}
