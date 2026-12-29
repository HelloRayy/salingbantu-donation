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
  clipZ: (poly: number[][], zMin: number) => number[][]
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

export function MedisIsometricMotion() {
  let svgEl: SVGSVGElement | undefined
  let figureEl: HTMLElement | undefined

  onMount(async () => {
    if (typeof window === 'undefined' || !svgEl || !figureEl) return

    await import('../lib/iso-engine.js')
    const iso = (window as unknown as { ISO?: IsoEngine }).ISO
    if (!iso) return

    const { v, projector, pathOf, ring, hull, clipZ, el, shutterClock, travel } = iso
    const svg = svgEl
    svg.innerHTML = ''

    const LOOP = 2.4
    const ex = [0.894, 0.447]
    const ey = [0.894, -0.447]
    const P = projector([96, 232], ex, ey)
    const V = P.V
    const clock = shutterClock()

    // Static open medical relief box: x in [56..136], y in [18..90], z in [0..44]
    const BX0 = 56
    const BX1 = 136
    const BY0 = 18
    const BY1 = 90
    const BZ0 = 0
    const BZ1 = 44

    const gBack = el('g', {}, svg)
    const gCoin = el('g', {}, svg)
    const gKit = el('g', {}, svg)
    const gFront = el('g', {}, svg)

    // 1. Ground shadow (solid ink offset -9, +10)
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
            .map((p) => [p[0] - 9, p[1] + 10]),
        ),
        class: 'ink',
      },
      gBack,
    )

    // 2. Box inner walls & slot floor (back -> side -> dark hole)
    const innerBack = [
      [BX0 + 5, BY1 - 5, BZ1],
      [BX1 - 5, BY1 - 5, BZ1],
      [BX1 - 5, BY1 - 5, BZ0 + 8],
      [BX0 + 5, BY1 - 5, BZ0 + 8],
    ]
    const innerLeft = [
      [BX0 + 5, BY0 + 5, BZ1],
      [BX0 + 5, BY1 - 5, BZ1],
      [BX0 + 5, BY1 - 5, BZ0 + 8],
      [BX0 + 5, BY0 + 5, BZ0 + 8],
    ]
    const innerHole = [
      [BX0 + 5, BY0 + 5, BZ1 - 6],
      [BX1 - 5, BY0 + 5, BZ1 - 6],
      [BX1 - 5, BY1 - 5, BZ1 - 6],
      [BX0 + 5, BY1 - 5, BZ1 - 6],
    ]
    el('path', { d: pathOf(innerBack.map(P)), class: 'o g2' }, gBack)
    el('path', { d: pathOf(innerLeft.map(P)), class: 'o g3' }, gBack)
    el('path', { d: pathOf(innerHole.map(P)), class: 'ink' }, gBack)

    // Top rim back & left edges
    const rimBack = [
      [BX0, BY1, BZ1],
      [BX1, BY1, BZ1],
      [BX1 - 5, BY1 - 5, BZ1],
      [BX0 + 5, BY1 - 5, BZ1],
    ]
    const rimLeft = [
      [BX0, BY0, BZ1],
      [BX0, BY1, BZ1],
      [BX0 + 5, BY1 - 5, BZ1],
      [BX0 + 5, BY0 + 5, BZ1],
    ]
    el('path', { d: pathOf(rimBack.map(P)), class: 'o paper' }, gBack)
    el('path', { d: pathOf(rimLeft.map(P)), class: 'o paper' }, gBack)

    // 3. Front & right outer walls of the medical box (drawn in gFront so items drop inside)
    const frontFace = [
      [BX0, BY0, BZ1],
      [BX1, BY0, BZ1],
      [BX1, BY0, BZ0],
      [BX0, BY0, BZ0],
    ]
    const rightFace = [
      [BX1, BY0, BZ1],
      [BX1, BY1, BZ1],
      [BX1, BY1, BZ0],
      [BX1, BY0, BZ0],
    ]
    const rimFront = [
      [BX0, BY0, BZ1],
      [BX1, BY0, BZ1],
      [BX1 - 5, BY0 + 5, BZ1],
      [BX0 + 5, BY0 + 5, BZ1],
    ]
    const rimRight = [
      [BX1, BY0, BZ1],
      [BX1, BY1, BZ1],
      [BX1 - 5, BY1 - 5, BZ1],
      [BX1 - 5, BY0 + 5, BZ1],
    ]

    el('path', { d: pathOf(frontFace.map(P)), class: 'o g1' }, gFront)
    el('path', { d: pathOf(rightFace.map(P)), class: 'o g2' }, gFront)
    el('path', { d: pathOf(rimFront.map(P)), class: 'o paper' }, gFront)
    el('path', { d: pathOf(rimRight.map(P)), class: 'o paper' }, gFront)

    // Coral medical cross emblem on front face (y = BY0)
    const cx = (BX0 + BX1) / 2
    const cz = 22
    const crossH = [
      [cx - 12, BY0, cz + 4],
      [cx + 12, BY0, cz + 4],
      [cx + 12, BY0, cz - 4],
      [cx - 12, BY0, cz - 4],
    ]
    const crossV = [
      [cx - 4, BY0, cz + 12],
      [cx + 4, BY0, cz + 12],
      [cx + 4, BY0, cz - 12],
      [cx - 4, BY0, cz - 12],
    ]
    el('path', { d: pathOf(crossH.map(P)), class: 'k med' }, gFront)
    el('path', { d: pathOf(crossV.map(P)), class: 'k med' }, gFront)

    // 4. Hero 1: Donation Coin flying in ballistic arc into the box (t in [0..0.52])
    const R = 15
    const TH = 4.5
    const easeCoin = gsap.parseEase('power1.inOut')
    const easeSpin = gsap.parseEase('sine.out')

    function coinPose(t: number) {
      const wrapT = ((t % LOOP) + LOOP) % LOOP
      const p = wrapT / LOOP
      if (p <= 0.52) {
        const u = easeCoin(p / 0.52)
        const x = -22 + 118 * u
        const y = 54
        const z = 54 + 4 * 62 * u * (1 - u) - 18 * Math.pow(u, 2)
        const theta = 0.4 + Math.PI * 1.4 * easeSpin(u)
        return { x, y, z, theta, visible: z > BZ1 - 12 }
      }
      return { x: 96, y: 54, z: 32, theta: 0, visible: false }
    }

    function drawCoin(
      L: { sil: SVGElement; face: SVGElement; inner: SVGElement },
      s: ReturnType<typeof coinPose>,
    ) {
      if (!s.visible) {
        L.sil.setAttribute('d', '')
        L.face.setAttribute('d', '')
        L.inner.setAttribute('d', '')
        return
      }
      const n = v.norm(v.rot([0, 0, 1], [0.4, 1, 0], s.theta))
      const a = v.norm(v.rot([1, 0, 0], [0.4, 1, 0], s.theta))
      const b = v.cross(n, a)
      const cTop = v.add([s.x, s.y, s.z], v.mul(n, TH / 2))
      const cBot = v.sub([s.x, s.y, s.z], v.mul(n, TH / 2))
      const rTop = clipZ(ring(cTop, a, b, R, 32), BZ1 - 4)
      const rBot = clipZ(ring(cBot, a, b, R, 32), BZ1 - 4)

      if (rTop.length < 3 || rBot.length < 3) {
        L.sil.setAttribute('d', '')
        L.face.setAttribute('d', '')
        L.inner.setAttribute('d', '')
        return
      }

      const top2d = rTop.map(P)
      const bot2d = rBot.map(P)
      const sil2d = hull([...top2d, ...bot2d])
      const facing = v.dot(n, V) >= 0 ? rTop : rBot
      const cFace = v.dot(n, V) >= 0 ? cTop : cBot
      const rIn = clipZ(ring(cFace, a, b, R * 0.56, 24), BZ1 - 4)

      L.sil.setAttribute('d', pathOf(sil2d))
      L.face.setAttribute('d', pathOf(facing.map(P)))
      L.inner.setAttribute('d', rIn.length >= 3 ? pathOf(rIn.map(P)) : '')
    }

    const fxCoin = iso.echo(
      gCoin,
      (g) => ({
        sil: el('path', { class: 'o g2' }, g),
        face: el('path', { class: 'o paper' }, g),
        inner: el('path', { class: 'd' }, g),
      }),
      { shutter: 120, spacing: 2 },
    )

    // 5. Hero 2: Medical Kit emerging from the box after coin lands (t in [0.46..1.0])
    const easePop = gsap.parseEase('back.out(1.45)')
    const easeDrop = gsap.parseEase('power2.in')

    function kitPose(t: number) {
      const wrapT = ((t % LOOP) + LOOP) % LOOP
      const p = wrapT / LOOP
      let z = BZ1 - 14
      let tilt = 0
      if (p >= 0.46 && p < 0.78) {
        const u = (p - 0.46) / 0.32
        z = BZ1 - 10 + 48 * easePop(u)
        tilt = 0.08 * Math.sin(u * Math.PI)
      } else if (p >= 0.78) {
        const u = (p - 0.78) / 0.22
        z = BZ1 + 38 - 48 * easeDrop(u)
        tilt = -0.04 * u
      }
      return { x: 76, y: 38, z, tilt }
    }

    const KW = 40
    const KD = 32
    const KH = 24

    function kitCorners(s: ReturnType<typeof kitPose>) {
      return [
        [s.x, s.y, s.z],
        [s.x + KW, s.y, s.z],
        [s.x, s.y + KD, s.z + KH],
        [s.x + KW, s.y + KD, s.z + KH],
      ]
    }

    function drawKit(
      L: { faces: SVGElement[]; emblem: SVGElement },
      s: ReturnType<typeof kitPose>,
    ) {
      const x0 = s.x
      const y0 = s.y
      const z0 = s.z
      const x1 = x0 + KW
      const y1 = y0 + KD
      const z1 = z0 + KH

      const faces = [
        { q: clipZ([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], BZ1 - 2) },
        { q: clipZ([[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], BZ1 - 2) },
        { q: clipZ([[x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [x1, y0, z0]], BZ1 - 2) },
      ]

      faces.forEach((f, i) => {
        L.faces[i].setAttribute('d', f.q.length >= 3 ? pathOf(f.q.map(P)) : '')
      })

      // Medical cross on top of the emerging kit
      const mcx = (x0 + x1) / 2
      const mcy = (y0 + y1) / 2
      const crossTop = clipZ(
        [
          [mcx - 8, mcy - 3, z1],
          [mcx + 8, mcy - 3, z1],
          [mcx + 8, mcy + 3, z1],
          [mcx - 8, mcy + 3, z1],
        ],
        BZ1 - 1,
      )
      const crossTop2 = clipZ(
        [
          [mcx - 3, mcy - 8, z1],
          [mcx + 3, mcy - 8, z1],
          [mcx + 3, mcy + 8, z1],
          [mcx - 3, mcy + 8, z1],
        ],
        BZ1 - 1,
      )
      if (crossTop.length >= 3 && crossTop2.length >= 3) {
        L.emblem.setAttribute('d', pathOf(crossTop.map(P)) + ' ' + pathOf(crossTop2.map(P)))
      } else {
        L.emblem.setAttribute('d', '')
      }
    }

    const fxKit = iso.echo(
      gKit,
      (g) => ({
        faces: [0, 1, 2].map((i) =>
          el('path', { class: 'o ' + ['med-soft', 'paper', 'g1'][i] }, g),
        ),
        emblem: el('path', { class: 'med' }, g),
      }),
      { shutter: 90, spacing: 1.8 },
    )

    function render(t: number) {
      clock.tick()
      const ppu = (svg as unknown as { __k?: number }).__k || 1

      const winC = fxCoin.open() * clock.dt
      const cA = coinPose(t - winC / 2)
      const cB = coinPose(t + winC / 2)
      const streakC =
        winC && cA.visible && cB.visible
          ? travel(
              [P([cA.x, cA.y, cA.z])],
              [P([cB.x, cB.y, cB.z])],
              ppu,
            )
          : 0
      fxCoin.paint((L, u) => drawCoin(L, coinPose(t + u * winC)), streakC)

      const winK = fxKit.open() * clock.dt
      const kA = kitCorners(kitPose(t - winK / 2)).map(P)
      const kB = kitCorners(kitPose(t + winK / 2)).map(P)
      const streakK = winK ? travel(kA, kB, ppu) : 0
      fxKit.paint((L, u) => drawKit(L, kitPose(t + u * winK)), streakK)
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
      tl.time(1.55)
      render(1.55)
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
      class="iso-panel w-[290px] sm:w-[340px] aspect-square mx-auto relative z-[2]"
    >
      <svg
        ref={svgEl}
        viewBox="0 0 380 380"
        role="img"
        aria-label="Animasi isometrik penyaluran dana donasi menjadi paket medis Kalimantan"
      />
    </figure>
  )
}
