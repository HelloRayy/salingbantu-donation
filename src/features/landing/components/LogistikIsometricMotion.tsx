import { onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import '../lib/iso-engine'
import '../styles/iso-panel.css'

interface IsoEngine {
  el: (tag: string, attrs?: Record<string, string | number>, parent?: Element) => SVGElement
  projector: (origin: [number, number], ex: [number, number], ey: [number, number]) => (pt: number[]) => [number, number]
  pathOf: (pts: [number, number][], close?: boolean) => string
  hull: (pts: [number, number][]) => [number, number][]
  ring: (center: number[], ax1: number[], ax2: number[], r: number, n?: number) => number[][]
  travel: (a: [number, number][], b: [number, number][], ppu?: number) => number
  v: {
    rot: (pt: number[], axis: number[], angle: number) => number[]
  }
  echo: <T>(
    parent: Element,
    make: (g: Element) => T,
    opts?: { shutter?: number; spacing?: number; floor?: number; ceil?: number; cap?: number },
  ) => {
    open: () => number
    paint: (fn: (hand: T, u: number) => void, streak: number) => void
  }
  clock: () => { dt: number; tick: () => void }
  fit: (svg: SVGSVGElement) => () => void
  reduced: () => boolean
}

function clipZ(poly: number[][], zMin: number): number[][] {
  if (!poly.length) return []
  const out: number[][] = []
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i]
    const prev = poly[(i + poly.length - 1) % poly.length]
    const curIn = cur[2] >= zMin
    const prevIn = prev[2] >= zMin
    if (curIn !== prevIn) {
      const t = (zMin - prev[2]) / (cur[2] - prev[2] || 1e-6)
      out.push([
        prev[0] + (cur[0] - prev[0]) * t,
        prev[1] + (cur[1] - prev[1]) * t,
        zMin,
      ])
    }
    if (curIn) out.push(cur)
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
  scale: 1.45,
  offsetX: -68,
  offsetY: -70,
}

export function LogistikIsometricMotion() {
  let figureRef: HTMLElement | undefined
  let svgRef: SVGSVGElement | undefined

  onMount(() => {
    if (typeof window === 'undefined' || !svgRef || !figureRef) return
    const iso = (window as unknown as { ISO?: IsoEngine }).ISO
    if (!iso) return

    const svg = svgRef
    const { el, projector, pathOf, hull, ring, travel, v } = iso
    const P = projector([38, 52], [0.894, 0.447], [0.894, -0.447])

    const gShadows = el('g', {}, svg)
    const gShadowBox = el('g', {}, svg)
    const gBack = el('g', {}, svg)
    const gInside = el('g', {}, svg)
    const gFront = el('g', {}, svg)
    const gOutside = el('g', {}, svg)

    const BX0 = -36
    const BX1 = 36
    const BY0 = -34
    const BY1 = 34
    const BZ0 = 0
    const BZ1 = 40
    const BCX = (BX0 + BX1) / 2
    const BCY = (BY0 + BY1) / 2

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

    // Front & right outer walls + Emerald logistics stripe
    el('path', { d: pathOf([[BX0, BY0, BZ1], [BX1, BY0, BZ1], [BX1, BY0, BZ0], [BX0, BY0, BZ0]].map(P)), class: 'o g1' }, gFront)
    el('path', { d: pathOf([[BX1, BY0, BZ1], [BX1, BY1, BZ1], [BX1, BY1, BZ0], [BX1, BY0, BZ0]].map(P)), class: 'o g2' }, gFront)

    // Emerald logistics ribbon on front wall
    el('path', { d: pathOf([[BCX - 18, BY0, 23], [BCX + 18, BY0, 23], [BCX + 18, BY0, 16], [BCX - 18, BY0, 16]].map(P)), class: 'k oxy' }, gFront)
    el('path', { d: pathOf([[BCX - 6, BY0, 25], [BCX + 6, BY0, 25], [BCX + 6, BY0, 14], [BCX - 6, BY0, 14]].map(P)), class: 'k cash-soft' }, gFront)

    const flapFrontEl = el('path', { class: 'o paper' }, gFront)
    const flapRightEl = el('path', { class: 'o paper' }, gFront)

    function drawHingedFlaps(openAmt: number) {
      const fbAngle = openAmt * 2.25
      const fbLen = (BY1 - BY0) * 0.505
      const fbY = BY1 - fbLen * Math.cos(fbAngle)
      const fbZ = BZ1 + fbLen * Math.sin(fbAngle)
      flapBackEl.setAttribute('d', pathOf([[BX0, BY1, BZ1], [BX1, BY1, BZ1], [BX1, fbY, fbZ], [BX0, fbY, fbZ]].map(P)))

      const ffAngle = openAmt * 2.35
      const ffY = BY0 + fbLen * Math.cos(ffAngle)
      const ffZ = BZ1 + fbLen * Math.sin(ffAngle)
      flapFrontEl.setAttribute('d', pathOf([[BX0, BY0, BZ1], [BX1, BY0, BZ1], [BX1, ffY, ffZ], [BX0, ffY, ffZ]].map(P)))

      const sideLen = (BX1 - BX0) * 0.48
      const flAngle = openAmt * 2.25
      const flX = BX0 + sideLen * Math.cos(flAngle)
      const flZ = BZ1 + sideLen * Math.sin(flAngle)
      flapLeftEl.setAttribute('d', pathOf([[BX0, BY0, BZ1], [BX0, BY1, BZ1], [flX, BY1, flZ], [flX, BY0, flZ]].map(P)))

      const frAngle = openAmt * 2.35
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

    const shSembako = el('path', { class: 'cast', opacity: '0' }, gShadows)
    const shGalon = el('path', { class: 'cast', opacity: '0' }, gShadows)
    const shTenda = el('path', { class: 'cast', opacity: '0' }, gShadows)

    const gSembako = el('g', {}, gOutside)
    const fxSembako = iso.echo(
      gSembako,
      (g) => ({
        top: el('path', { class: 'o amber-soft' }, g),
        front: el('path', { class: 'o paper' }, g),
        right: el('path', { class: 'o g1' }, g),
        band: el('path', { class: 'k amber' }, g),
        label: el('path', { class: 'k oxy' }, g),
      }),
      { shutter: 90, spacing: 2 },
    )

    const gGalon = el('g', {}, gOutside)
    const fxGalon = iso.echo(
      gGalon,
      (g) => ({
        body: el('path', { class: 'o water-soft' }, g),
        shoulder: el('path', { class: 'o water-soft' }, g),
        neck: el('path', { class: 'o paper' }, g),
        cap: el('path', { class: 'k water' }, g),
        rib: el('path', { class: 'd' }, g),
      }),
      { shutter: 90, spacing: 2 },
    )

    const gTenda = el('g', {}, gOutside)
    const fxTenda = iso.echo(
      gTenda,
      (g) => ({
        roofLeft: el('path', { class: 'o oxy' }, g),
        roofRight: el('path', { class: 'o oxy-soft' }, g),
        front: el('path', { class: 'o paper' }, g),
        door: el('path', { class: 'k hole' }, g),
        ridge: el('path', { class: 'd' }, g),
      }),
      { shutter: 90, spacing: 2 },
    )

    const easeIn = gsap.parseEase('power1.inOut')
    const easeClose = gsap.parseEase('power2.inOut')
    const easeOpen = gsap.parseEase('back.out(1.45)')
    const easeBounce = gsap.parseEase('bounce.out')

    const LOOP = LOCKED_CFG.loopDuration

    function boxOpenAmount(t: number) {
      const p = (((t % LOOP) + LOOP) % LOOP) / LOOP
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

    function drawSembako(
      L: { top: SVGElement; front: SVGElement; right: SVGElement; band: SVGElement; label: SVGElement },
      x: number,
      y: number,
      z: number,
      zClip: number,
    ) {
      if (z < -40) {
        L.top.setAttribute('d', '')
        L.front.setAttribute('d', '')
        L.right.setAttribute('d', '')
        L.band.setAttribute('d', '')
        L.label.setAttribute('d', '')
        return
      }
      const W = 44
      const D = 30
      const H = 26
      const x1 = x + W
      const y1 = y + D
      const z1 = z + H
      const fT = clipZ([[x, y, z1], [x1, y, z1], [x1, y1, z1], [x, y1, z1]], zClip)
      const fF = clipZ([[x, y, z1], [x1, y, z1], [x1, y, z], [x, y, z]], zClip)
      const fR = clipZ([[x1, y, z1], [x1, y1, z1], [x1, y1, z], [x1, y, z]], zClip)
      const bF = clipZ([[x, y, z + 15], [x1, y, z + 15], [x1, y, z + 9], [x, y, z + 9]], zClip)
      const lbl = clipZ([[x + 15, y, z + 18], [x + 29, y, z + 18], [x + 29, y, z + 6], [x + 15, y, z + 6]], zClip)
      L.top.setAttribute('d', fT.length >= 3 ? pathOf(fT.map(P)) : '')
      L.front.setAttribute('d', fF.length >= 3 ? pathOf(fF.map(P)) : '')
      L.right.setAttribute('d', fR.length >= 3 ? pathOf(fR.map(P)) : '')
      L.band.setAttribute('d', bF.length >= 3 ? pathOf(bF.map(P)) : '')
      L.label.setAttribute('d', lbl.length >= 3 ? pathOf(lbl.map(P)) : '')
    }

    function drawGalon(
      L: { body: SVGElement; shoulder: SVGElement; neck: SVGElement; cap: SVGElement; rib: SVGElement },
      cx: number,
      cy: number,
      z: number,
      zClip: number,
    ) {
      if (z < -75) {
        L.body.setAttribute('d', '')
        L.shoulder.setAttribute('d', '')
        L.neck.setAttribute('d', '')
        L.cap.setAttribute('d', '')
        L.rib.setAttribute('d', '')
        return
      }
      const R = 16
      const H = 36
      const bot = clipZ(ring([cx, cy, z], [1, 0, 0], [0, 1, 0], R, 24), zClip)
      const mid = clipZ(ring([cx, cy, z + H], [1, 0, 0], [0, 1, 0], R, 24), zClip)
      const neckBot = clipZ(ring([cx, cy, z + H + 9], [1, 0, 0], [0, 1, 0], 6.5, 16), zClip)
      const neckTop = clipZ(ring([cx, cy, z + H + 15], [1, 0, 0], [0, 1, 0], 6.5, 16), zClip)
      const capRing = clipZ(ring([cx, cy, z + H + 17], [1, 0, 0], [0, 1, 0], 7, 16), zClip)
      if (bot.length < 3 || mid.length < 3 || neckBot.length < 3) {
        L.body.setAttribute('d', '')
        L.shoulder.setAttribute('d', '')
        L.neck.setAttribute('d', '')
        L.cap.setAttribute('d', '')
        L.rib.setAttribute('d', '')
        return
      }
      L.body.setAttribute('d', pathOf(hull([...bot.map(P), ...mid.map(P)])))
      L.shoulder.setAttribute('d', pathOf(hull([...mid.map(P), ...neckBot.map(P)])))
      L.neck.setAttribute('d', neckTop.length >= 3 ? pathOf(hull([...neckBot.map(P), ...neckTop.map(P)])) : '')
      L.cap.setAttribute('d', capRing.length >= 3 ? pathOf(capRing.map(P)) : '')
      const rib1 = clipZ(ring([cx, cy, z + H * 0.45], [1, 0, 0], [0, 1, 0], R + 0.3, 18).slice(0, 10), zClip)
      L.rib.setAttribute('d', rib1.length >= 2 ? pathOf(rib1.map(P), false) : '')
    }

    function drawTenda(
      L: { roofLeft: SVGElement; roofRight: SVGElement; front: SVGElement; door: SVGElement; ridge: SVGElement },
      x: number,
      y: number,
      z: number,
      zClip: number,
    ) {
      if (z < -40) {
        L.roofLeft.setAttribute('d', '')
        L.roofRight.setAttribute('d', '')
        L.front.setAttribute('d', '')
        L.door.setAttribute('d', '')
        L.ridge.setAttribute('d', '')
        return
      }
      const W = 48
      const D = 46
      const H = 32
      const cx = x + W / 2
      const fFront = clipZ([[x, y, z], [x + W, y, z], [cx, y, z + H]], zClip)
      const fRight = clipZ([[x + W, y, z], [x + W, y + D, z], [cx, y + D, z + H], [cx, y, z + H]], zClip)
      const fLeft = clipZ([[x, y, z], [cx, y, z + H], [cx, y + D, z + H], [x, y + D, z]], zClip)
      const fDoor = clipZ([[cx - 9, y, z], [cx + 9, y, z], [cx, y, z + 20]], zClip)
      const rLine = clipZ([[cx, y, z + H], [cx, y + D, z + H]], zClip)
      L.roofLeft.setAttribute('d', fLeft.length >= 3 ? pathOf(fLeft.map(P)) : '')
      L.roofRight.setAttribute('d', fRight.length >= 3 ? pathOf(fRight.map(P)) : '')
      L.front.setAttribute('d', fFront.length >= 3 ? pathOf(fFront.map(P)) : '')
      L.door.setAttribute('d', fDoor.length >= 3 ? pathOf(fDoor.map(P)) : '')
      L.ridge.setAttribute('d', rLine.length >= 2 ? pathOf(rLine.map(P), false) : '')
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

    const clock = iso.clock()

    function render(t: number) {
      clock.tick()
      const ppu = (svg as unknown as { __k?: number }).__k || 1
      const p = (((t % LOOP) + LOOP) % LOOP) / LOOP

      drawHingedFlaps(boxOpenAmount(t))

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

      const winD = fxGalon.open() * clock.dt
      const sPose = (tt: number) => dropPose(tt, -80, -24, 0.0)
      const gPose = (tt: number) => dropPose(tt, 14, -84, 0.035)
      const tPose = (tt: number) => dropPose(tt, 72, -18, 0.07)

      const sp = sPose(t)
      const gp = gPose(t)
      const tp = tPose(t)
      gSembako.setAttribute('opacity', sp.opacity.toFixed(2))
      gGalon.setAttribute('opacity', gp.opacity.toFixed(2))
      gTenda.setAttribute('opacity', tp.opacity.toFixed(2))
      updateShadow(shSembako, sp.x, sp.y, 44, 30, sp.shadowOp)
      updateShadow(shGalon, gp.x - 16, gp.y - 16, 32, 32, gp.shadowOp)
      updateShadow(shTenda, tp.x, tp.y, 48, 46, tp.shadowOp)

      const sS = winD ? travel([P([sPose(t - winD / 2).x, sPose(t - winD / 2).y, sPose(t - winD / 2).z])], [P([sPose(t + winD / 2).x, sPose(t + winD / 2).y, sPose(t + winD / 2).z])], ppu) : 0
      const sG = winD ? travel([P([gPose(t - winD / 2).x, gPose(t - winD / 2).y, gPose(t - winD / 2).z])], [P([gPose(t + winD / 2).x, gPose(t + winD / 2).y, gPose(t + winD / 2).z])], ppu) : 0
      const sT = winD ? travel([P([tPose(t - winD / 2).x, tPose(t - winD / 2).y, tPose(t - winD / 2).z])], [P([tPose(t + winD / 2).x, tPose(t + winD / 2).y, tPose(t + winD / 2).z])], ppu) : 0

      fxSembako.paint((hand, u) => {
        const s = sPose(t + u * winD)
        drawSembako(hand, s.x, s.y, s.z, s.outside ? -10 : BZ1 - 2)
      }, sS)
      fxGalon.paint((hand, u) => {
        const s = gPose(t + u * winD)
        drawGalon(hand, s.x, s.y, s.z, s.outside ? -10 : BZ1 - 2)
      }, sG)
      fxTenda.paint((hand, u) => {
        const s = tPose(t + u * winD)
        drawTenda(hand, s.x, s.y, s.z, s.outside ? -10 : BZ1 - 2)
      }, sT)
    }

    const stopFit = iso.fit(svg)
    let tl: gsap.core.Timeline | undefined

    if (iso.reduced()) {
      render(LOOP * 0.78)
    } else {
      tl = gsap.timeline({ repeat: -1 })
      tl.set({}, {}, LOOP)
      tl.eventCallback('onUpdate', () => {
        if (tl) render(tl.time())
      })
      render(0)
    }

    onCleanup(() => {
      tl?.kill()
      stopFit()
    })
  })

  return (
    <div class="relative w-full mx-auto overflow-visible">
      <figure
        ref={figureRef}
        class="iso-panel w-full max-w-[600px] mx-auto aspect-[3/2] bg-transparent border-0 shadow-none overflow-visible"
      >
        <svg
          ref={svgRef}
          viewBox="-260 -200 520 340"
          class="overflow-visible"
          style={{
            transform: `translate(${LOCKED_CFG.offsetX}px, ${LOCKED_CFG.offsetY}px) scale(${LOCKED_CFG.scale})`,
            'transform-origin': 'center center',
          }}
          aria-label="Animasi isometrik logistik dan dapur umum: uang masuk ke kotak posko menghasilkan sembako, galon air bersih, dan tenda darurat"
        />
      </figure>
    </div>
  )
}
