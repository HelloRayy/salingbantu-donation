import { Link } from '@tanstack/solid-router'
import { For, Show, createEffect, createSignal, onCleanup, onMount } from 'solid-js'
import { Check, ChevronUp, Download, Eraser, RotateCcw, Volume2, VolumeX } from 'lucide-solid'
import gsap from 'gsap'
import { formatRupiah, generateTransactionCode } from '~/lib/utils'
import { useBrushSound } from '../hooks/useBrushSound'

type BrushKind = 'bristles' | 'marker' | 'chalk'

const BRUSH_OPTIONS: { id: BrushKind; label: string }[] = [
  { id: 'bristles', label: 'BRISTLES' },
  { id: 'marker', label: 'MARKER' },
  { id: 'chalk', label: 'CHALK' },
]

const STEPS = [
  {
    num: '01',
    title: 'CREATE YOUR SYMBOL',
    desc: 'Join our campaign and create your own unique symbol for our logo. Protect and support by design, one symbol at a time.',
  },
  {
    num: '02',
    title: 'SIGN THE PLEDGE',
    desc: 'Add your name (or stay anonymous) and confirm your pledge to stand together.',
  },
  {
    num: '03',
    title: 'DONATE TO THE CAUSE',
    desc: 'Choose your donation amount and complete the simulated QRIS payment.',
  },
  {
    num: '04',
    title: 'SHARE YOUR SYMBOL',
    desc: 'Download your generated campaign poster and share your support.',
  },
] as const

const PRESET_AMOUNTS = [25_000, 50_000, 100_000, 250_000]

export function DonateCreatePage() {
  const [step, setStep] = createSignal<1 | 2 | 3 | 4>(1)
  const [hasDrawing, setHasDrawing] = createSignal(false)
  const [isEraser, setIsEraser] = createSignal(false)
  const [brushKind, setBrushKind] = createSignal<BrushKind>('bristles')
  const [brushMenuOpen, setBrushMenuOpen] = createSignal(false)
  const [soundMuted, setSoundMuted] = createSignal(false)
  const [weight, setWeight] = createSignal(18)
  const [symbolDataUrl, setSymbolDataUrl] = createSignal<string | null>(null)
  const brushSound = useBrushSound()

  const [donorName, setDonorName] = createSignal('')
  const [isAnonymous, setIsAnonymous] = createSignal(false)
  const [pledgeAccepted, setPledgeAccepted] = createSignal(false)
  const [pledgeError, setPledgeError] = createSignal(false)

  const [amount, setAmount] = createSignal(50_000)
  const [customAmount, setCustomAmount] = createSignal('')
  const [txCode, setTxCode] = createSignal('')
  const [posterUrl, setPosterUrl] = createSignal<string | null>(null)

  let rootRef: HTMLDivElement | undefined
  let stageRef: HTMLElement | undefined
  let tooltipRef: HTMLDivElement | undefined
  let canvasRef: HTMLCanvasElement | undefined
  let emptyDataUrl = ''
  let drawing = false
  let lastPt = { x: 0, y: 0 }

  onMount(() => {
    if (canvasRef) {
      canvasRef.width = 720
      canvasRef.height = 900
      emptyDataUrl = canvasRef.toDataURL('image/png', 1)
    }

    // Exact POWA entrance motion (power3.out / power2.out, 0.5-0.7s)
    if (rootRef) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          '[data-donate-enter]',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: 'power3.out' },
        )
        if (tooltipRef) {
          gsap.to(tooltipRef, {
            y: -6,
            duration: 1.1,
            repeat: -1,
            yoyo: true,
            ease: 'power2.inOut',
          })
        }
      }, rootRef)
      onCleanup(() => ctx.revert())
    }
  })

  // Smooth step transition matching POWA (duration 0.5s, power3.out)
  createEffect(() => {
    const _current = step()
    if (!stageRef) return
    gsap.fromTo(
      stageRef,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' },
    )
  })

  const checkHasDrawing = () => {
    if (!canvasRef) return
    const current = canvasRef.toDataURL('image/png', 1)
    setHasDrawing(current !== emptyDataUrl)
  }

  const getCanvasPoint = (e: PointerEvent) => {
    if (!canvasRef) return { x: 0, y: 0 }
    const rect = canvasRef.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvasRef.width,
      y: ((e.clientY - rect.top) / rect.height) * canvasRef.height,
    }
  }

  // Multi-engine brush stroke (Silky parallel-hairline Bristles / Marker / Chalk + Eraser)
  const drawSegment = (
    ctx: CanvasRenderingContext2D,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
  ) => {
    const r = weight()
    const dx = x1 - x0
    const dy = y1 - y0
    const angle = Math.atan2(dy, dx)
    const nx = Math.cos(angle + Math.PI / 2)
    const ny = Math.sin(angle + Math.PI / 2)

    ctx.save()
    ctx.globalCompositeOperation = isEraser() ? 'destination-out' : 'source-over'
    ctx.strokeStyle = '#a133ff'
    ctx.fillStyle = '#a133ff'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    if (isEraser()) {
      ctx.lineWidth = r * 2.2
      ctx.beginPath()
      ctx.moveTo(x0, y0)
      ctx.lineTo(x1, y1)
      ctx.stroke()
      ctx.restore()
      return
    }

    const kind = brushKind()
    if (kind === 'marker') {
      ctx.globalAlpha = 0.92
      ctx.lineWidth = r * 1.3
      ctx.beginPath()
      ctx.moveTo(x0, y0)
      ctx.lineTo(x1, y1)
      ctx.stroke()
      ctx.restore()
      return
    }

    if (kind === 'chalk') {
      const dist = Math.hypot(dx, dy)
      const steps = Math.max(1, Math.ceil(dist / 3))
      for (let s = 0; s <= steps; s++) {
        const t = s / steps
        const cx = x0 + dx * t
        const cy = y0 + dy * t
        for (let g = 0; g < 10; g++) {
          const a = Math.random() * Math.PI * 2
          const d = Math.random() * r * 0.9
          ctx.globalAlpha = 0.14 + Math.random() * 0.32
          ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2.2, 2.2)
        }
      }
      ctx.restore()
      return
    }

    // Silky parallel-hairline Bristles matching powa.snp.agency
    const hairs = 14
    for (let i = 0; i < hairs; i++) {
      const frac = i / (hairs - 1) - 0.5
      const offset = frac * r * 1.45
      const ox = nx * offset
      const oy = ny * offset
      const edgeFade = 1 - Math.abs(frac) * 1.15
      ctx.globalAlpha = Math.max(0.12, edgeFade * (0.28 + Math.random() * 0.28))
      ctx.lineWidth = Math.max(1.2, r * (0.11 + (1 - Math.abs(frac)) * 0.1))
      ctx.beginPath()
      ctx.moveTo(x0 + ox, y0 + oy)
      ctx.lineTo(x1 + ox, y1 + oy)
      ctx.stroke()
    }
    ctx.restore()
  }

  const onPointerDown = (e: PointerEvent) => {
    if (!canvasRef) return
    const ctx = canvasRef.getContext('2d')
    if (!ctx) return
    setBrushMenuOpen(false)
    drawing = true
    canvasRef.setPointerCapture(e.pointerId)
    lastPt = getCanvasPoint(e)
    brushSound.startStroke()
    drawSegment(ctx, lastPt.x, lastPt.y, lastPt.x + 0.1, lastPt.y + 0.1)
  }

  const onPointerMove = (e: PointerEvent) => {
    if (!drawing || !canvasRef) return
    const ctx = canvasRef.getContext('2d')
    if (!ctx) return
    const pt = getCanvasPoint(e)
    const dist = Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y)
    brushSound.updateStroke(dist)
    drawSegment(ctx, lastPt.x, lastPt.y, pt.x, pt.y)
    lastPt = pt
  }

  const onPointerUp = () => {
    if (!drawing) return
    drawing = false
    brushSound.stopStroke()
    checkHasDrawing()
  }

  const handleResetCanvas = () => {
    if (!canvasRef) return
    const ctx = canvasRef.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvasRef.width, canvasRef.height)
    setHasDrawing(false)
    setIsEraser(false)
  }

  const finalAmount = () => {
    const parsed = Number(customAmount().replace(/\D/g, ''))
    return parsed > 0 ? parsed : amount()
  }

  // Step 4 Off-screen Poster Compositor (776 x 970 Retina 2x)
  const buildPoster = (symUrl: string | null, name: string) => {
    const out = document.createElement('canvas')
    out.width = 776
    out.height = 970
    const ctx = out.getContext('2d')
    if (!ctx) return

    ctx.scale(2, 2) // 388 x 485 logical coordinate space
    const grad = ctx.createLinearGradient(0, 0, 388, 485)
    grad.addColorStop(0, '#241038')
    grad.addColorStop(0.55, '#591c99')
    grad.addColorStop(1, '#141414')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 388, 485)

    // Subtle header copy matching POWA compositor
    ctx.fillStyle = '#ffffff'
    ctx.font = '800 italic 14px Figtree, sans-serif'
    ctx.fillText('SALINGBANTU', 24, 34)
    ctx.textAlign = 'right'
    ctx.font = '700 10px Figtree, sans-serif'
    ctx.fillText('CREATE &', 364, 28)
    ctx.fillText('DONATE', 364, 41)

    const finishPoster = () => {
      ctx.textAlign = 'left'
      ctx.fillStyle = 'rgba(255,255,255,0.75)'
      ctx.font = '600 10px Figtree, sans-serif'
      ctx.fillText(txCode(), 24, 461)

      ctx.textAlign = 'right'
      ctx.fillStyle = '#ffffff'
      ctx.font = '800 italic 14px Figtree, sans-serif'
      ctx.fillText(name.toUpperCase(), 364, 461)
      setPosterUrl(out.toDataURL('image/png', 1))
    }

    if (symUrl) {
      const img = new Image()
      img.onload = () => {
        ctx.drawImage(img, 54, 72, 280, 350)
        finishPoster()
      }
      img.src = symUrl
    } else {
      finishPoster()
    }
  }

  const handleNextStep = () => {
    if (step() === 1) {
      if (!hasDrawing() || !canvasRef) return
      setSymbolDataUrl(canvasRef.toDataURL('image/png', 1))
      setStep(2)
      return
    }
    if (step() === 2) {
      if (!pledgeAccepted()) {
        setPledgeError(true)
        return
      }
      setPledgeError(false)
      setTxCode(generateTransactionCode())
      setStep(3)
      return
    }
    if (step() === 3) {
      const displayDonor = isAnonymous() || !donorName().trim() ? 'Anonim' : donorName().trim()
      setStep(4)
      buildPoster(symbolDataUrl(), displayDonor)
    }
  }

  const handleDownloadPoster = () => {
    const url = posterUrl()
    if (!url) return
    const a = document.createElement('a')
    a.href = url
    a.download = `salingbantu-symbol-${txCode() || 'poster'}.png`
    a.click()
  }

  onCleanup(() => {
    drawing = false
  })

  createEffect(() => {
    if (pledgeAccepted()) setPledgeError(false)
  })

  return (
    <div
      ref={rootRef}
      class="relative min-h-[100svh] w-full overflow-hidden text-[#242424] flex flex-col justify-between transition-colors duration-500"
      style={{
        'background-color': step() === 4 ? '#dfc3f8' : '#f6f4f2',
      }}
    >
      {/* Top Header */}
      <header
        data-donate-enter
        class="relative z-20 px-6 sm:px-10 py-6 flex items-center justify-between will-change-transform"
      >
        <Link to="/" aria-label="home page" class="inline-flex items-center">
          <img
            src="/assets/powa/logo.svg"
            alt="POWA"
            class="h-[34px] sm:h-[41px] w-auto"
            style={{
              filter:
                'brightness(0) saturate(100%) invert(27%) sepia(92%) saturate(5687%) hue-rotate(269deg) brightness(99%) contrast(106%)',
            }}
          />
        </Link>

        <Link
          to="/"
          class="text-[#242424] text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.06em] underline underline-offset-4 hover:opacity-70 transition-opacity"
        >
          ← Back to Home
        </Link>
      </header>

      {/* Left Stepper Sidebar (matching powa.snp.agency/donate-&-create) */}
      <aside
        data-donate-enter
        class="hidden lg:flex fixed left-8 bottom-8 z-20 w-[260px] flex-col will-change-transform"
      >
        <For each={STEPS}>
          {(item, idx) => {
            const stepNum = idx() + 1
            const isActive = () => step() === stepNum
            const isDone = () => step() > stepNum

            return (
              <div class="py-3 border-b border-black/10 first:border-t-0">
                <div
                  class="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.08em] transition-colors"
                  classList={{
                    'text-[#242424]': isActive(),
                    'text-[#a133ff]': isDone(),
                    'text-[#b7b6b4]': !isActive() && !isDone(),
                  }}
                >
                  <span>{item.num}</span>
                  <span>{item.title}</span>
                </div>
                <Show when={isActive()}>
                  <p class="mt-3 text-[12px] leading-[1.35] text-[#404040]">
                    {item.desc}
                  </p>
                </Show>
              </div>
            )
          }}
        </For>
      </aside>

      {/* Step 01: P [CANVAS] WA exact 1520x848 proportions */}
      <Show when={step() === 1}>
        <main
          ref={stageRef}
          class="relative flex-1 flex flex-col items-center justify-center px-4 pb-20 will-change-transform"
        >
          {/* Tooltip arrow + "Draw your symbol here" — bobs gently & fades out after first stroke */}
          <div
            ref={tooltipRef}
            class="relative z-20 -mb-14 sm:-mb-[84px] -ml-14 sm:-ml-20 flex items-center gap-2 text-[#a133ff] select-none pointer-events-none transition-opacity duration-300"
            style={{ opacity: hasDrawing() ? 0 : 1 }}
          >
            <svg width="55" height="45" viewBox="0 0 55 45" fill="none" aria-hidden="true">
              <path
                d="M4 18C18 4 30 28 13 28C3 28 13 8 32 19C42 25 46 34 47 40M47 40L39 34M47 40L52 32"
                stroke="#a133ff"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <span class="text-[12px] sm:text-[13px] font-medium leading-[1.2] text-left">
              Draw your<br />symbol here
            </span>
          </div>

          {/* Exact unified P [CANVAS 390x488] WA lockup */}
          <div
            data-donate-enter
            class="relative flex items-center justify-center select-none will-change-transform"
          >
            <span class="relative z-0 font-black text-[#a133ff] text-[clamp(6rem,14.5vw,13.5rem)] leading-[0.82] tracking-[-0.04em] -mr-10 sm:-mr-[78px]">
              P
            </span>

            {/* Borderless transparent 4:5 Canvas (390x488 @ 1520w, 720x900 internal) */}
            <div class="relative z-10 w-[240px] sm:w-[390px] aspect-[4/5] flex items-center justify-center">
              <canvas
                ref={canvasRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                class="w-full h-full touch-none cursor-crosshair"
              />
            </div>

            <span class="relative z-0 font-black text-[#a133ff] text-[clamp(6rem,14.5vw,13.5rem)] leading-[0.82] tracking-[-0.04em] -ml-10 sm:-ml-[78px]">
              WA
            </span>
          </div>

          {/* Exact DrawControl bottom toolbar (w: 469, h: 53, y: 758 @ 1520x848) */}
          <div class="fixed bottom-[37px] left-1/2 -translate-x-1/2 z-30 grid grid-cols-[53px_156px_156px_52px_52px] max-w-[95vw] w-[469px] h-[53px] bg-white border border-black/10">
            {/* Reset */}
            <button
              type="button"
              aria-label="Reset kanvas"
              onClick={handleResetCanvas}
              class="h-full flex items-center justify-center border-r border-black/10 hover:bg-[#f6ebff] transition-colors cursor-pointer"
            >
              <RotateCcw class="w-4 h-4 text-[#242424]" />
            </button>

            {/* BRUSH selector with upward options */}
            <div class="relative h-full border-r border-black/10">
              <button
                type="button"
                onClick={() => {
                  setIsEraser(false)
                  setBrushMenuOpen((prev) => !prev)
                }}
                class="w-full h-full px-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] cursor-pointer"
                classList={{ 'bg-[#f6ebff]/60': !isEraser() }}
              >
                <span>{brushKind()}</span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="w-9 h-2.5 rounded-full bg-[#a133ff] block" />
                  <ChevronUp
                    class="w-3.5 h-3.5 transition-transform"
                    classList={{ 'rotate-180': brushMenuOpen() }}
                  />
                </span>
              </button>

              <Show when={brushMenuOpen()}>
                <div class="absolute left-0 right-0 bottom-full mb-1 bg-white border border-black/10 shadow-md">
                  <For each={BRUSH_OPTIONS}>
                    {(opt) => (
                      <button
                        type="button"
                        onClick={() => {
                          setBrushKind(opt.id)
                          setIsEraser(false)
                          setBrushMenuOpen(false)
                        }}
                        class="w-full h-11 px-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.06em] border-b border-black/10 last:border-b-0 hover:bg-[#f6ebff] cursor-pointer"
                        classList={{ 'text-[#a133ff]': brushKind() === opt.id }}
                      >
                        <span>{opt.label}</span>
                        <span class="w-9 h-2 rounded-full bg-[#a133ff] block" />
                      </button>
                    )}
                  </For>
                </div>
              </Show>
            </div>

            {/* WEIGHT slider */}
            <div class="h-full px-3 flex items-center justify-between gap-2 border-r border-black/10">
              <span class="text-[11px] font-semibold uppercase tracking-[0.06em]">
                WEIGHT
              </span>
              <input
                type="range"
                min="8"
                max="36"
                value={weight()}
                onInput={(e) => setWeight(Number(e.currentTarget.value))}
                class="w-16 accent-[#242424] cursor-pointer"
                aria-label="Brush weight"
              />
            </div>

            {/* Eraser */}
            <button
              type="button"
              aria-label="Eraser"
              onClick={() => setIsEraser((prev) => !prev)}
              class="h-full flex items-center justify-center border-r border-black/10 transition-colors cursor-pointer"
              classList={{
                'bg-[#242424] text-white': isEraser(),
                'text-[#242424] hover:bg-[#f6ebff]': !isEraser(),
              }}
            >
              <Eraser class="w-4 h-4" />
            </button>

            {/* Sound Toggle */}
            <button
              type="button"
              aria-label={soundMuted() ? 'Nyalakan suara kuas' : 'Matikan suara kuas'}
              onClick={() => {
                const next = !soundMuted()
                setSoundMuted(next)
                brushSound.setMuted(next)
              }}
              class="h-full flex items-center justify-center transition-colors cursor-pointer hover:bg-[#f6ebff]"
            >
              <Show when={soundMuted()} fallback={<Volume2 class="w-4 h-4 text-[#242424]" />}>
                <VolumeX class="w-4 h-4 text-[#adabaa]" />
              </Show>
            </button>
          </div>
        </main>
      </Show>

      {/* STEP 02 — SIGN THE PLEDGE */}
      <Show when={step() === 2}>
        <main ref={stageRef} class="relative flex-1 flex items-center justify-center px-6 pb-24 will-change-transform">
          <div class="w-full max-w-[490px] flex flex-col gap-6">
            <div>
              <span class="text-[11px] font-bold uppercase tracking-[0.16em] text-[#a133ff]">
                02 / Sign The Pledge
              </span>
              <h1 class="mt-2 font-extrabold italic uppercase text-4xl sm:text-5xl leading-[0.86] tracking-[-0.02em]">
                Stand Together With Us
              </h1>
            </div>

            <div>
              <label class="block text-xs font-bold uppercase tracking-[0.1em] text-[#404040]">
                Nama Anda
              </label>
              <input
                type="text"
                disabled={isAnonymous()}
                placeholder={isAnonymous() ? 'Tercatat sebagai Anonim' : 'Masukkan nama untuk poster dukungan'}
                value={donorName()}
                onInput={(e) => setDonorName(e.currentTarget.value)}
                class="mt-2 w-full px-4 py-3.5 bg-white border border-black/15 text-sm focus:outline-none focus:border-[#a133ff] disabled:bg-[#e9e6e2]"
              />
              <label class="mt-3 inline-flex items-center gap-2 text-xs text-[#404040] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymous()}
                  onChange={(e) => setIsAnonymous(e.currentTarget.checked)}
                  class="accent-[#a133ff] w-4 h-4"
                />
                Sembunyikan nama saya (tampilkan sebagai Anonim)
              </label>
            </div>

            <label
              class="flex items-start gap-3 p-4 bg-white border cursor-pointer transition-colors"
              classList={{
                'border-[#ff4b55]': pledgeError(),
                'border-black/15': !pledgeError(),
              }}
            >
              <input
                type="checkbox"
                checked={pledgeAccepted()}
                onChange={(e) => setPledgeAccepted(e.currentTarget.checked)}
                class="mt-0.5 accent-[#a133ff] w-4 h-4 shrink-0"
              />
              <span class="text-xs sm:text-sm leading-snug text-[#404040]">
                Saya menyetujui simbol dukungan saya ditampilkan secara publik sebagai bagian dari kampanye solidaritas SalingBantu.
              </span>
            </label>
            <Show when={pledgeError()}>
              <p class="text-xs text-[#ff4b55] font-medium -mt-3">
                Centang persetujuan ikrar terlebih dahulu untuk melanjutkan.
              </p>
            </Show>
          </div>
        </main>
      </Show>

      {/* STEP 03 — DONATE TO THE CAUSE (QRIS) */}
      <Show when={step() === 3}>
        <main ref={stageRef} class="relative flex-1 flex items-center justify-center px-6 pb-24 will-change-transform">
          <div class="w-full max-w-[520px] flex flex-col gap-6">
            <div>
              <span class="text-[11px] font-bold uppercase tracking-[0.16em] text-[#a133ff]">
                03 / Donate To The Cause · {txCode()}
              </span>
              <h1 class="mt-2 font-extrabold italic uppercase text-4xl sm:text-5xl leading-[0.86] tracking-[-0.02em]">
                Salurkan Donasi
              </h1>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <For each={PRESET_AMOUNTS}>
                {(preset) => (
                  <button
                    type="button"
                    onClick={() => {
                      setAmount(preset)
                      setCustomAmount('')
                    }}
                    class="py-3 px-3 border text-xs sm:text-sm font-bold tabular-nums cursor-pointer transition-colors"
                    classList={{
                      'bg-[#242424] text-white border-[#242424]':
                        !customAmount() && amount() === preset,
                      'bg-white text-[#242424] border-black/15 hover:border-[#242424]':
                        Boolean(customAmount()) || amount() !== preset,
                    }}
                  >
                    {formatRupiah(preset)}
                  </button>
                )}
              </For>
            </div>

            <input
              type="number"
              min="1000"
              placeholder="Nominal lain (Rp)"
              value={customAmount()}
              onInput={(e) => setCustomAmount(e.currentTarget.value)}
              class="w-full px-4 py-3 bg-white border border-black/15 text-sm focus:outline-none focus:border-[#a133ff]"
            />

            <div class="p-5 bg-white border border-black/15 flex flex-col sm:flex-row items-center gap-5">
              <svg viewBox="0 0 120 120" class="w-28 h-28 shrink-0" aria-label="QRIS Simulasi">
                <rect width="120" height="120" fill="#fff" />
                <rect x="8" y="8" width="32" height="32" fill="#242424" />
                <rect x="14" y="14" width="20" height="20" fill="#fff" />
                <rect x="18" y="18" width="12" height="12" fill="#242424" />
                <rect x="80" y="8" width="32" height="32" fill="#242424" />
                <rect x="86" y="14" width="20" height="20" fill="#fff" />
                <rect x="90" y="18" width="12" height="12" fill="#242424" />
                <rect x="8" y="80" width="32" height="32" fill="#242424" />
                <rect x="14" y="86" width="20" height="20" fill="#fff" />
                <rect x="18" y="90" width="12" height="12" fill="#242424" />
                <rect x="48" y="48" width="24" height="24" fill="#a133ff" />
                <rect x="48" y="14" width="10" height="10" fill="#242424" />
                <rect x="64" y="20" width="8" height="18" fill="#242424" />
                <rect x="16" y="52" width="20" height="8" fill="#242424" />
                <rect x="82" y="52" width="24" height="12" fill="#242424" />
                <rect x="52" y="84" width="16" height="24" fill="#242424" />
              </svg>
              <div class="text-center sm:text-left">
                <p class="text-xs uppercase tracking-[0.12em] text-[#6b6b6b]">
                  QRIS Simulasi SalingBantu
                </p>
                <p class="mt-1 text-2xl font-extrabold italic tabular-nums">
                  {formatRupiah(finalAmount())}
                </p>
                <p class="mt-1 text-xs text-[#6b6b6b]">
                  Tekan <strong>SIMULASI BAYAR</strong> di kanan bawah untuk mengonfirmasi transaksi.
                </p>
              </div>
            </div>
          </div>
        </main>
      </Show>

      {/* STEP 04 — SHARE YOUR SYMBOL (CongratulationsScreen) */}
      <Show when={step() === 4}>
        <main ref={stageRef} class="relative flex-1 flex flex-col items-center justify-center px-6 pb-24 text-center will-change-transform">
          <div class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#242424]">
            <Check class="w-4 h-4 text-[#a133ff]" />
            <span>Terkonfirmasi · {txCode()}</span>
          </div>
          <h1 class="mt-2 font-extrabold italic uppercase text-3xl sm:text-5xl leading-[0.88] tracking-[-0.02em]">
            Thank You For Standing With Us
          </h1>

          <Show when={posterUrl()}>
            {(url) => (
              <div class="mt-6 w-[250px] sm:w-[290px] aspect-[4/5] shadow-2xl border border-black/15 overflow-hidden bg-[#141414]">
                <img src={url()} alt="Generated Campaign Symbol Poster" class="w-full h-full object-cover" />
              </div>
            )}
          </Show>

          <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleDownloadPoster}
              class="inline-flex items-center gap-2 px-7 py-3.5 rounded-[56.25px] bg-[#242424] hover:bg-black text-white text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer"
            >
              <Download class="w-4 h-4" />
              Download Poster
            </button>
            <Link
              to="/"
              class="inline-flex items-center px-7 py-3.5 rounded-[56.25px] border border-[#242424]/30 hover:bg-white text-[#242424] text-xs font-semibold uppercase tracking-[0.08em]"
            >
              Kembali ke Home
            </Link>
          </div>
        </main>
      </Show>

      {/* Bottom Right Fixed NEXT STEP Button (exact 137x46 @ bottom 38px right 45px) */}
      <Show when={step() < 4}>
        <div class="fixed bottom-[38px] right-[45px] z-30">
          <button
            type="button"
            disabled={step() === 1 && !hasDrawing()}
            onClick={handleNextStep}
            class="min-w-[137px] h-[46px] px-6 rounded-[56.25px] text-[13.1333px] font-semibold uppercase tracking-[0.08em] transition-all duration-200 whitespace-nowrap"
            classList={{
              'bg-[#a133ff] hover:bg-[#b35efd] text-white cursor-pointer':
                !(step() === 1 && !hasDrawing()),
              'bg-[#f6ebff] text-[#a133ff]/50 cursor-not-allowed':
                step() === 1 && !hasDrawing(),
            }}
          >
            {step() === 3 ? 'SIMULASI BAYAR' : 'NEXT STEP'}
          </button>
        </div>
      </Show>
    </div>
  )
}
