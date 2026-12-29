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
  moneyArcHeight: 40,
  dropSpread: 112,
  dropHeight: 64,
  loopDuration: 4,
  scale: 1.5,
  offsetX: -76,
  offsetY: -76,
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

    // Inner box walls & dark cavity
    el('path', { d: pathOf([[BX0 + 4, BY1 - 4, BZ1], [BX1 - 4, BY1 - 4, BZ1], [BX1 - 4, BY1 - 4, BZ0 + 8], [BX0 + 4, BY1 - 4, BZ0 + 8]].map(P)), class: 'o g2' }, gBack)
    el('path', { d: pathOf([[BX0 + 4, BY0 + 4, BZ1], [BX0 + 4, BY1 - 4, BZ1], [BX0 + 4, BY1 - 4, BZ0 + 8], [BX0 + 4, BY0 + 4, BZ0 + 8]].map(P)), class: 'o g3' }, gBack)
    el('path', { d: pathOf([[BX0 + 4, BY0 + 4, BZ1 - 4], [BX1 - 4, BY0 + 4, BZ1 - 4], [BX1 - 4, BY1 - 4, BZ1 - 4], [BX0 + 4, BY1 - 4, BZ1 - 4]].map(P)), class: 'hole' }, gBack)

    // Dynamic hinged box flaps (appended AFTER .hole so closed flaps cover the cavity cleanly)
    const flapBackEl = el('path', { class: 'o g2' }, gBack)
    const flapLeftEl = el('path', { class: 'o g1' }, gBack)

    // Front & right outer walls + medical cross
    el('path', { d: pathOf([[BX0, BY0, BZ1], [BX1, BY0, BZ1], [BX1, BY0, BZ0], [BX0, BY0, BZ0]].map(P)), class: 'o g1' }, gFront)
    el('path', { d: pathOf([[BX1, BY0, BZ1], [BX1, BY1, BZ1], [BX1, BY1, BZ0], [BX1, BY0, BZ0]].map(P)), class: 'o g2' }, gFront)

    const cz = 20
    el('path', { d: pathOf([[BCX - 11, BY0, cz + 3.5], [BCX + 11, BY0, cz + 3.5], [BCX + 11, BY0, cz - 3.5], [BCX - 11, BY0, cz - 3.5]].map(P)), class: 'k med' }, gFront)
    el('path', { d: pathOf([[BCX - 3.5, BY0, cz + 11], [BCX + 3.5, BY0, cz + 11], [BCX + 3.5, BY0, cz - 11], [BCX - 3.5, BY0, cz - 11]].map(P)), class: 'k med' }, gFront)

    // Front & right hinged flaps (drawn in gFront so they close cleanly over the box)
    const flapFrontEl = el('path', { class: 'o paper' }, gFront)
    const flapRightEl = el('path', { class: 'o paper' }, gFront)

    function drawHingedFlaps(openAmt: number) {
      // openAmt: 0 = flat closed across top, 1 = opened outward ~135deg
      const fbAngle = openAmt * 2.25 // rotates around +X at y=BY1
      const fbLen = (BY1 - BY0) * 0.505
      const fbY = BY1 - fbLen * Math.cos(fbAngle)
      const fbZ = BZ1 + fbLen * Math.sin(fbAngle)
      flapBackEl.setAttribute('d', pathOf([[BX0, BY1, BZ1], [BX1, BY1, BZ1], [BX1, fbY, fbZ], [BX0, fbY, fbZ]].map(P)))

      const ffAngle = openAmt * 2.35 // rotates around -X at y=BY0
      const ffY = BY0 + fbLen * Math.cos(ffAngle)
      const ffZ = BZ1 + fbLen * Math.sin(ffAngle)
      flapFrontEl.setAttribute('d', pathOf([[BX0, BY0, BZ1], [BX1, BY0, BZ1], [BX1, ffY, ffZ], [BX0, ffY, ffZ]].map(P)))

      const sideLen = (BX1 - BX0) * 0.48
      const flAngle = openAmt * 2.25 // rotates at x=BX0
      const flX = BX0 + sideLen * Math.cos(flAngle)
      const flZ = BZ1 + sideLen * Math.sin(flAngle)
      flapLeftEl.setAttribute('d', pathOf([[BX0, BY0, BZ1], [BX0, BY1, BZ1], [flX, BY1, flZ], [flX, BY0, flZ]].map(P)))

      const frAngle = openAmt * 2.35 // rotates at x=BX1
      const frX = BX1 - sideLen * Math.cos(frAngle)
      const frZ = BZ1 + sideLen * Math.sin(frAngle)
      flapRightEl.setAttribute('d', pathOf([[BX1, BY0, BZ1], [BX1, BY1, BZ1], [frX, BY1, frZ], [frX, BY0, frZ]].map(P)))
    }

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

    const gStretcher = el('g', {}, gOutside)
    const fxStretcher = iso.echo(
      gStretcher,
      (g) => ({
        rails: el('path', { class: 'o g3' }, g),
        bedTop: el('path', { class: 'o med-soft' }, g),
        bedFront: el('path', { class: 'o paper' }, g),
        bedRight: el('path', { class: 'o g1' }, g),
        straps: el('path', { class: 'k med' }, g),
      }),
      { shutter: 90, spacing: 2 },
    )

    const gOxy = el('g', {}, gOutside)
    const fxOxy = iso.echo(
      gOxy,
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

    const gKit = el('g', {}, gOutside)
    const fxKit = iso.echo(
      gKit,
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
    const easeClose = gsap.parseEase('power2.inOut')
    const easeOpen = gsap.parseEase('back.out(1.45)')
    const easeBounce = gsap.parseEase('bounce.out')

    function boxOpenAmount(t: number) {
      const p = (((t % LOOP) + LOOP) % LOOP) / LOOP
      // 0.00..0.30: open (money enters)
      // 0.30..0.44: closing (kardus nutup)
      // 0.44..0.58: closed hold (durasi nutup lebih lama)
      // 0.58..0.66: opening again (kardus buka -> muncul alat)
      // 0.66..1.00: open
      if (p < 0.3) return 1
      if (p < 0.44) return 1 - easeClose((p - 0.3) / 0.14)
      if (p < 0.58) return 0
      if (p < 0.66) return Math.min(1.08, easeOpen((p - 0.58) / 0.08))
      return 1
    }

    function moneyPose(t: number, idx: number) {
      const p = (((t % LOOP) + LOOP) % LOOP) / LOOP
      const start = idx * 0.048
      const dur = 0.22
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
      const tStart = 0.61 + delay
      const tLand = tStart + 0.21
      const tHold = 0.90
      if (p < tStart) return { x: BCX - 14, y: BCY - 10, z: -80, outside: false, shadowOp: 0, opacity: 0 }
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
        return { x, y, z, outside: z > BZ1 - 4 || u > 0.32, shadowOp: u > 0.35 ? 0.55 : 0, opacity: 1 }
      }
      if (p < tHold) return { x: tx, y: ty, z: 0, outside: true, shadowOp: 0.75, opacity: 1 }
      // Fade out in place at the end of the loop without flying back into the box
      const fade = Math.max(0, 1 - (p - tHold) / 0.08)
      return {
        x: tx,
        y: ty,
        z: 0,
        outside: true,
        shadowOp: 0.75 * fade,
        opacity: fade,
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
      const p = (((t % LOOP) + LOOP) % LOOP) / LOOP

      // Hinged flaps: open -> close after money enters -> open again before alkes drop
      drawHingedFlaps(boxOpenAmount(t))

      // Subtle box recoil when money lands (0.12..0.30) and when box pops open (0.58..0.69)
      let boxBounceY = 0
      if (p >= 0.12 && p < 0.30) {
        boxBounceY = 2.4 * Math.abs(Math.sin(((p - 0.12) / 0.18) * Math.PI * 2.5))
      } else if (p >= 0.58 && p < 0.69) {
        boxBounceY = -2.4 * Math.sin(((p - 0.58) / 0.11) * Math.PI)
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
      const oPose = (tt: number) => dropPose(tt, 14, -84, 0.035)
      const kPose = (tt: number) => dropPose(tt, 74, -18, 0.07)

      const mp = mPose(t)
      const op = oPose(t)
      const kp = kPose(t)
      gStretcher.setAttribute('opacity', mp.opacity.toFixed(2))
      gOxy.setAttribute('opacity', op.opacity.toFixed(2))
      gKit.setAttribute('opacity', kp.opacity.toFixed(2))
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
      tl.time(3.0)
      render(3.0)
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
      style={{
        transform: `translate(${LOCKED_CFG.offsetX}px, ${LOCKED_CFG.offsetY}px) scale(${LOCKED_CFG.scale})`,
      }}
      class="iso-panel w-[320px] sm:w-[400px] aspect-square mx-auto relative z-[2] origin-center overflow-visible"
    >
      <svg
        ref={svgEl}
        viewBox="0 0 380 380"
        class="overflow-visible"
        role="img"
        aria-label="Animasi isometrik lima uang masuk kardus lalu kardus menutup dan membuka kembali memunculkan tandu, tabung oksigen troli, dan kotak P3K"
      />
    </figure>
  )
}
