import gsap from 'gsap'
import { onCleanup, onMount } from 'solid-js'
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
}

export function MedisIsometricMotion() {
  let svgEl: SVGSVGElement | undefined
  let figureEl: HTMLElement | undefined

  onMount(async () => {
    if (typeof window === 'undefined' || !svgEl || !figureEl) return

    await import('../lib/iso-engine.js')
    const iso = (window as unknown as { ISO?: IsoEngine }).ISO
    if (!iso) return

    const { v, projector, pathOf, ring, hull, el, shutterClock, travel } = iso
    const svg = svgEl
    svg.innerHTML = ''

    const LOOP = LOCKED_CFG.loopDuration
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

    const gBack = el('g', {}, svg)
    const gShadows = el('g', {}, svg)
    const gInside = el('g', {}, svg)
    const gFront = el('g', {}, svg)
    const gOutside = el('g', {}, svg)

    // Soft diffused ground shadow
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
      gBack,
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
    const shMask = el('path', { class: 'cast', opacity: '0' }, gShadows)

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

    const fxMask = iso.echo(
      el('g', {}, gOutside),
      (g) => ({
        straps: el('path', { class: 'd' }, g),
        top: el('path', { class: 'o paper' }, g),
        front: el('path', { class: 'o g1' }, g),
        right: el('path', { class: 'o g2' }, g),
        clip: el('path', { class: 'k med-soft' }, g),
        pleats: el('path', { class: 'd' }, g),
      }),
      { shutter: 90, spacing: 2 },
    )

    const easeIn = gsap.parseEase('power1.inOut')
    const easeBounce = gsap.parseEase('bounce.out')
    const easeBackIn = gsap.parseEase('power2.in')

    function moneyPose(t: number, idx: number) {
      const p = (((t % LOOP) + LOOP) % LOOP) / LOOP
      const start = idx * 0.055
      const dur = 0.28
      if (p < start || p > start + dur) return { x: BCX, y: BCY, z: 20, angle: 0, visible: false }
      const u = easeIn((p - start) / dur)
      const rad = ((LOCKED_CFG.moneyAngle + (idx - 2) * 14) * Math.PI) / 180
      const sx = BCX + Math.cos(rad) * 135
      const sy = BCY + Math.sin(rad) * 135
      return {
        x: sx + (BCX - sx) * u,
        y: sy + (BCY - sy) * u,
        z: 82 * (1 - u) + 32 * u + 4 * LOCKED_CFG.moneyArcHeight * u * (1 - u),
        angle: -0.4 + 2.4 * u + idx * 0.4,
        visible: true,
      }
    }

    function dropPose(t: number, targetDx: number, targetDy: number, delay: number) {
      const p = (((t % LOOP) + LOOP) % LOOP) / LOOP
      const tStart = 0.36 + delay
      const tLand = tStart + 0.3
      const tHold = 0.84
      if (p < tStart) return { x: BCX - 14, y: BCY - 10, z: -80, outside: false, shadowOp: 0 }
      const tx = BCX + targetDx * (LOCKED_CFG.dropSpread / 66)
      const ty = BCY + targetDy * (LOCKED_CFG.dropSpread / 66)
      if (p < tLand) {
        const u = (p - tStart) / (tLand - tStart)
        const x = BCX - 14 + (tx - (BCX - 14)) * Math.min(1, u * 1.15)
        const y = BCY - 10 + (ty - (BCY - 10)) * Math.min(1, u * 1.15)
        const z =
          u < 0.45
            ? BZ1 - 12 + (LOCKED_CFG.dropHeight + 12) * Math.sin((u / 0.45) * (Math.PI / 2))
            : (BZ1 + LOCKED_CFG.dropHeight) * (1 - easeBounce((u - 0.45) / 0.55))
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

    function drawMask(
      L: { straps: SVGElement; top: SVGElement; front: SVGElement; right: SVGElement; clip: SVGElement; pleats: SVGElement },
      x: number,
      y: number,
      z: number,
      zClip: number,
    ) {
      if (z < -40) {
        L.straps.setAttribute('d', '')
        L.top.setAttribute('d', '')
        L.front.setAttribute('d', '')
        L.right.setAttribute('d', '')
        L.clip.setAttribute('d', '')
        L.pleats.setAttribute('d', '')
        return
      }
      const W = 34
      const D = 24
      const H = 14
      const x1 = x + W
      const y1 = y + D
      const z1 = z + H
      const sL = clipZ([[x, y + 5, z + 7], [x - 8, y + 8, z + 7], [x - 8, y + D - 8, z + 7], [x, y + D - 5, z + 7]], zClip)
      const sR = clipZ([[x1, y + 5, z + 7], [x1 + 8, y + 8, z + 7], [x1 + 8, y + D - 8, z + 7], [x1, y + D - 5, z + 7]], zClip)
      L.straps.setAttribute('d', [sL, sR].filter((s) => s.length >= 2).map((s) => pathOf(s.map(P), false)).join(' '))
      const fT = clipZ([[x, y, z1], [x1, y, z1], [x1, y1, z1], [x, y1, z1]], zClip)
      const fF = clipZ([[x, y, z1], [x1, y, z1], [x1, y, z], [x, y, z]], zClip)
      const fR = clipZ([[x1, y, z1], [x1, y1, z1], [x1, y1, z], [x1, y, z]], zClip)
      L.top.setAttribute('d', fT.length >= 3 ? pathOf(fT.map(P)) : '')
      L.front.setAttribute('d', fF.length >= 3 ? pathOf(fF.map(P)) : '')
      L.right.setAttribute('d', fR.length >= 3 ? pathOf(fR.map(P)) : '')
      const nc = clipZ([[x + 8, y + 3, z1], [x + 26, y + 3, z1], [x + 26, y + 7, z1], [x + 8, y + 7, z1]], zClip)
      L.clip.setAttribute('d', nc.length >= 3 ? pathOf(nc.map(P)) : '')
      const p1 = clipZ([[x + 4, y + 12, z1], [x + 30, y + 12, z1]], zClip)
      const p2 = clipZ([[x + 4, y + 18, z1], [x + 30, y + 18, z1]], zClip)
      L.pleats.setAttribute('d', [p1, p2].filter((p) => p.length >= 2).map((p) => pathOf(p.map(P), false)).join(' '))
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
      const oPose = (tt: number) => dropPose(tt, 14, -84, 0.05)
      const kPose = (tt: number) => dropPose(tt, 74, -18, 0.1)
      const maskPose = (tt: number) => dropPose(tt, -78, 36, 0.14)

      const mp = mPose(t)
      const op = oPose(t)
      const kp = kPose(t)
      const mkp = maskPose(t)
      updateShadow(shStretcher, mp.x, mp.y, 56, 26, mp.shadowOp)
      updateShadow(shOxy, op.x - 14, op.y - 14, 28, 28, op.shadowOp)
      updateShadow(shKit, kp.x, kp.y, 38, 28, kp.shadowOp)
      updateShadow(shMask, mkp.x, mkp.y, 34, 24, mkp.shadowOp)

      const sM = winD ? travel([P([mPose(t - winD / 2).x, mPose(t - winD / 2).y, mPose(t - winD / 2).z])], [P([mPose(t + winD / 2).x, mPose(t + winD / 2).y, mPose(t + winD / 2).z])], ppu) : 0
      const sO = winD ? travel([P([oPose(t - winD / 2).x, oPose(t - winD / 2).y, oPose(t - winD / 2).z])], [P([oPose(t + winD / 2).x, oPose(t + winD / 2).y, oPose(t + winD / 2).z])], ppu) : 0
      const sK = winD ? travel([P([kPose(t - winD / 2).x, kPose(t - winD / 2).y, kPose(t - winD / 2).z])], [P([kPose(t + winD / 2).x, kPose(t + winD / 2).y, kPose(t + winD / 2).z])], ppu) : 0
      const sMk = winD ? travel([P([maskPose(t - winD / 2).x, maskPose(t - winD / 2).y, maskPose(t - winD / 2).z])], [P([maskPose(t + winD / 2).x, maskPose(t + winD / 2).y, maskPose(t + winD / 2).z])], ppu) : 0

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
      fxMask.paint((hand, u) => {
        const s = maskPose(t + u * winD)
        drawMask(hand, s.x, s.y, s.z, s.outside ? -10 : BZ1 - 2)
      }, sMk)
    }

    const tl = gsap.timeline({
      repeat: -1,
      onUpdate: () => render(tl.time()),
    })
    tl.set({}, {}, LOOP)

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
    <figure
      ref={figureEl}
      class="iso-panel w-[300px] sm:w-[360px] aspect-square mx-auto relative z-[2]"
    >
      <svg
        ref={svgEl}
        viewBox="0 0 380 380"
        role="img"
        aria-label="Animasi isometrik lima uang masuk kardus lalu keluar tandu, tabung oksigen troli, kotak P3K, dan masker N95"
      />
    </figure>
  )
}
