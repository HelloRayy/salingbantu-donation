import { Link } from '@tanstack/solid-router'
import { For, Show, createEffect, createSignal, onCleanup, onMount } from 'solid-js'
import { Check, Download, Eraser, RotateCcw, Volume2, VolumeX } from 'lucide-solid'
import gsap from 'gsap'
import { createMidtransQris } from '../services/midtransSandbox'
import { formatRupiah, generateTransactionCode } from '~/lib/utils'
import {
  POWA_BRUSHES,
  createOfficialPowaBrush,
  type PowaBrushId,
  type PowaBrushInstance,
} from '../hooks/usePowaBrushes'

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

const REF_WIDTH = 1520
const REF_HEIGHT = 848

export function DonateCreatePage() {
  const [step, setStep] = createSignal<1 | 2 | 3 | 4>(1)
  const [stageScale, setStageScale] = createSignal(1)
  const [isCompactViewport, setIsCompactViewport] = createSignal(false)
  const [hasDrawing, setHasDrawing] = createSignal(false)
  const [isEraser, setIsEraser] = createSignal(false)
  const [brushKind, setBrushKind] = createSignal<PowaBrushId>('brush1')
  const [brushMenuOpen, setBrushMenuOpen] = createSignal(false)
  const [soundMuted, setSoundMuted] = createSignal(false)
  const [weight, setWeight] = createSignal(10)
  const [symbolDataUrl, setSymbolDataUrl] = createSignal<string | null>(null)
  let activeBrush: PowaBrushInstance | null = null
  let activeAudio: HTMLAudioElement | null = null
  let scaleScreen = 1

  const [donorName, setDonorName] = createSignal('')
  const [isAnonymous, setIsAnonymous] = createSignal(false)
  const [pledgeAccepted, setPledgeAccepted] = createSignal(false)
  const [pledgeError, setPledgeError] = createSignal(false)

  const [amount, setAmount] = createSignal(50_000)
  const [customAmount, setCustomAmount] = createSignal('')
  const [amountChosen, setAmountChosen] = createSignal(false)
  const [qrLoading, setQrLoading] = createSignal(false)
  const [qrUrl, setQrUrl] = createSignal('')
  const [txCode, setTxCode] = createSignal('')
  const [posterUrl, setPosterUrl] = createSignal<string | null>(null)

  let rootRef: HTMLDivElement | undefined
  let stageRef: HTMLElement | undefined
  let pledgeErrorRef: HTMLParagraphElement | undefined
  let nextBtnRef: HTMLButtonElement | undefined
  let tooltipRef: HTMLDivElement | undefined
  let canvasRef: HTMLCanvasElement | undefined
  let emptyDataUrl = ''
  let drawing = false

  const activeBrushMeta = () => POWA_BRUSHES.find((b) => b.id === brushKind()) ?? POWA_BRUSHES[0]

  const syncScaleScreen = () => {
    if (!canvasRef) return
    const rect = canvasRef.getBoundingClientRect()
    if (rect.width > 0) {
      scaleScreen = canvasRef.width / rect.width
    }
  }

  const initBrush = (id: PowaBrushId) => {
    activeBrush?.dispose?.()
    activeBrush = createOfficialPowaBrush(id)
    if (activeAudio) {
      activeAudio.pause()
      activeAudio.src = ''
      activeAudio = null
    }
    const meta = POWA_BRUSHES.find((b) => b.id === id)
    if (meta && typeof Audio !== 'undefined') {
      const audio = new Audio(meta.soundSrc)
      audio.loop = true
      audio.volume = meta.soundVolume
      audio.muted = soundMuted()
      activeAudio = audio
    }
  }

  const STORAGE_KEY = 'sb_donate_draft_v1'

  onMount(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const saved = JSON.parse(raw)
        if (saved.step && saved.step >= 1 && saved.step <= 4) setStep(saved.step)
        if (typeof saved.donorName === 'string') setDonorName(saved.donorName)
        if (typeof saved.pledgeAccepted === 'boolean') setPledgeAccepted(saved.pledgeAccepted)
        if (typeof saved.amount === 'number') setAmount(saved.amount)
        if (typeof saved.customAmount === 'string') setCustomAmount(saved.customAmount)
        if (typeof saved.amountChosen === 'boolean') setAmountChosen(saved.amountChosen)
        if (typeof saved.symbolDataUrl === 'string' && saved.symbolDataUrl) {
          setSymbolDataUrl(saved.symbolDataUrl)
          setHasDrawing(true)
          if (canvasRef) {
            const img = new Image()
            img.onload = () => {
              const ctx = canvasRef?.getContext('2d')
              if (ctx && canvasRef) {
                ctx.clearRect(0, 0, canvasRef.width, canvasRef.height)
                ctx.drawImage(img, 0, 0, canvasRef.width, canvasRef.height)
              }
            }
            img.src = saved.symbolDataUrl
          }
        }
      }
    } catch {
      // ignore corrupted draft
    }

    const updateStageScale = () => {
      const vw = window.visualViewport?.width ?? window.innerWidth
      const vh = window.visualViewport?.height ?? window.innerHeight
      const compact = vw < 1024
      setIsCompactViewport(compact)
      // Mathematically cancels out browser zoom on desktop; keep fluid 100% width/height on compact viewports (<1024px)
      setStageScale(compact ? 1 : Math.min(vw / REF_WIDTH, vh / REF_HEIGHT))
      syncScaleScreen()
    }
    updateStageScale()
    window.addEventListener('resize', updateStageScale)
    window.visualViewport?.addEventListener('resize', updateStageScale)

    if (canvasRef) {
      canvasRef.width = 720
      canvasRef.height = 900
      emptyDataUrl = canvasRef.toDataURL('image/png', 1)
      syncScaleScreen()
    }

    initBrush(brushKind())

    // Official POWA gsap.ticker render loop (runs Graffiti drips, Roller 50-particle springs & Marker every frame)
    const onTick = () => {
      if (!canvasRef || step() !== 1 || !activeBrush) return
      const ctx = canvasRef.getContext('2d')
      if (!ctx) return
      syncScaleScreen()
      ctx.globalCompositeOperation = isEraser() ? 'destination-out' : 'source-over'
      activeBrush.setScale((weight() / 10) * scaleScreen)
      ctx.save()
      activeBrush.render(ctx)
      ctx.restore()
    }
    gsap.ticker.add(onTick)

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
      onCleanup(() => {
        window.removeEventListener('resize', updateStageScale)
        window.visualViewport?.removeEventListener('resize', updateStageScale)
        gsap.ticker.remove(onTick)
        activeBrush?.dispose?.()
        if (activeAudio) {
          activeAudio.pause()
          activeAudio = null
        }
        ctx.revert()
      })
    } else {
      onCleanup(() => {
        window.removeEventListener('resize', updateStageScale)
        window.visualViewport?.removeEventListener('resize', updateStageScale)
        gsap.ticker.remove(onTick)
        activeBrush?.dispose?.()
        if (activeAudio) {
          activeAudio.pause()
          activeAudio = null
        }
      })
    }
  })

  // Re-initialize official brush & MP3 audio when user switches brush
  createEffect(() => {
    const id = brushKind()
    if (typeof window !== 'undefined' && canvasRef) {
      initBrush(id)
    }
  })

  createEffect(() => {
    if (activeAudio) {
      activeAudio.muted = soundMuted()
    }
  })

  createEffect(() => {
    const val = finalAmount()
    if (!amountChosen() || val <= 0) return
    setQrLoading(true)
    const timer = window.setTimeout(() => setQrLoading(false), 450)
    onCleanup(() => window.clearTimeout(timer))
  })

  createEffect(() => {
    if (pledgeError() && pledgeErrorRef) {
      gsap.fromTo(
        pledgeErrorRef,
        { opacity: 0, y: -4, x: 0 },
        { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' },
      )
      gsap.to(pledgeErrorRef, {
        keyframes: [
          { x: -7, duration: 0.06 },
          { x: 7, duration: 0.06 },
          { x: -5, duration: 0.06 },
          { x: 5, duration: 0.06 },
          { x: -2, duration: 0.05 },
          { x: 0, duration: 0.05 },
        ],
        ease: 'power2.out',
      })
    }
  })

  createEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          step: step(),
          donorName: donorName(),
          pledgeAccepted: pledgeAccepted(),
          amount: amount(),
          customAmount: customAmount(),
          amountChosen: amountChosen(),
          symbolDataUrl: symbolDataUrl(),
        }),
      )
    } catch {
      // ignore quota errors
    }
  })

  createEffect(() => {
    if (step() !== 3 || !amountChosen()) return
    const amt = finalAmount()
    if (amt <= 0) return
    setQrLoading(true)
    createMidtransQris({
      orderId: `SB-${Date.now()}`,
      amount: amt,
      donorName: donorName() || 'Anonymous',
    })
      .then((res) => {
        setQrUrl(res.qrUrl)
      })
      .catch(() => {
        setQrUrl('')
      })
      .finally(() => {
        setQrLoading(false)
      })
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

  const onPointerDown = (e: PointerEvent) => {
    if (!canvasRef || !activeBrush) return
    const ctx = canvasRef.getContext('2d')
    if (!ctx) return
    setBrushMenuOpen(false)
    syncScaleScreen()
    drawing = true
    canvasRef.setPointerCapture(e.pointerId)
    const pt = getCanvasPoint(e)
    ctx.globalCompositeOperation = isEraser() ? 'destination-out' : 'source-over'
    activeBrush.setScale((weight() / 10) * scaleScreen)
    activeBrush.startStroke(pt.x, pt.y, e.pressure || 0.5)
    if (activeAudio && !isEraser() && !soundMuted()) {
      activeAudio.play().catch(() => {})
    }
  }

  const onPointerMove = (e: PointerEvent) => {
    if (!drawing || !canvasRef || !activeBrush) return
    const ctx = canvasRef.getContext('2d')
    if (!ctx) return
    const pt = getCanvasPoint(e)
    ctx.globalCompositeOperation = isEraser() ? 'destination-out' : 'source-over'
    activeBrush.moveStroke(pt.x, pt.y, e.pressure || 0.5)
    if (activeAudio && activeAudio.paused && !isEraser() && !soundMuted()) {
      activeAudio.play().catch(() => {})
    }
  }

  const onPointerUp = (e: PointerEvent) => {
    if (!drawing || !activeBrush) return
    const pt = getCanvasPoint(e)
    drawing = false
    activeBrush.endStroke(pt.x, pt.y, 0)
    if (activeAudio) {
      activeAudio.pause()
      activeAudio.currentTime = 0
    }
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
      class="relative w-full text-[#242424] flex justify-center transition-colors duration-500"
      classList={{
        'h-[100dvh] overflow-hidden items-center': step() === 1 || !isCompactViewport(),
        'min-h-[100dvh] overflow-x-hidden overflow-y-auto items-start':
          step() > 1 && isCompactViewport(),
      }}
      style={{
        'background-color': step() === 4 ? '#dfc3f8' : '#f6f4f2',
      }}
    >
      {/* Zoom-locked 1520x848 reference stage on desktop (>=1024px); fluid 100% layout on mobile & tablet */}
      <div
        class="relative shrink-0 flex flex-col justify-between"
        style={{
          width: isCompactViewport() ? '100%' : `${REF_WIDTH}px`,
          height: isCompactViewport()
            ? step() === 1
              ? '100dvh'
              : 'auto'
            : `${REF_HEIGHT}px`,
          'min-height': isCompactViewport() && step() > 1 ? '100dvh' : undefined,
          transform: isCompactViewport() ? 'none' : `scale(${stageScale()})`,
          'transform-origin': 'center center',
        }}
      >
        {/* Top Header (Desktop >=1024px) — exact DevTools coords [45, 38, 134, 38] */}
        <header
          data-donate-enter
          class="hidden lg:flex absolute left-[45px] right-[45px] top-[38px] z-20 items-center justify-between will-change-transform"
        >
          <Link to="/" aria-label="home page" class="inline-flex items-center">
            <img
              src="/assets/powa/logo.svg"
              alt="POWA"
              class="w-[134px] h-[38px]"
              style={{
                filter:
                  'brightness(0) saturate(100%) invert(27%) sepia(92%) saturate(5687%) hue-rotate(269deg) brightness(99%) contrast(106%)',
              }}
            />
          </Link>

          <button
            type="button"
            aria-label={soundMuted() ? 'Nyalakan suara kuas' : 'Matikan suara kuas'}
            onClick={() => setSoundMuted((prev) => !prev)}
            class="w-9 h-9 flex items-center justify-center rounded-full border border-black/10 bg-white/80 hover:bg-white transition-colors cursor-pointer"
          >
            <Show when={soundMuted()} fallback={<Volume2 class="w-4 h-4 text-[#242424]" />}>
              <VolumeX class="w-4 h-4 text-[#adabaa]" />
            </Show>
          </button>
        </header>

        {/* Mobile & Tablet Top Bar (<1024px) */}
        <div class="flex lg:hidden items-center justify-between px-4 sm:px-6 pt-3 pb-2 relative z-20 shrink-0">
          <Link
            to="/"
            class="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#242424] underline underline-offset-4"
          >
            BACK
          </Link>
          <span class="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#242424]">
            STEP 0{step()} / 04
          </span>
          <button
            type="button"
            aria-label={soundMuted() ? 'Nyalakan suara kuas' : 'Matikan suara kuas'}
            onClick={() => setSoundMuted((prev) => !prev)}
            class="w-8 h-8 flex items-center justify-center rounded-full border border-black/10 bg-white/80 hover:bg-white transition-colors cursor-pointer"
          >
            <Show when={soundMuted()} fallback={<Volume2 class="w-3.5 h-3.5 text-[#242424]" />}>
              <VolumeX class="w-3.5 h-3.5 text-[#adabaa]" />
            </Show>
          </button>
        </div>

        {/* Left Stepper Sidebar (Desktop >=1024px) — exact DevTools coords left: 45px, bottom: 38px, w: 234px */}
        <aside
          data-donate-enter
          class="hidden lg:flex absolute left-[45px] bottom-[38px] z-20 w-[234px] flex-col will-change-transform"
        >
          <For each={STEPS}>
            {(item, idx) => {
              const stepNum = idx() + 1
              const isActive = () => step() === stepNum
              const isDone = () => step() > stepNum

              return (
                <div class="py-[13px] border-b border-black/10 last:border-b-0">
                  <button
                    type="button"
                    disabled={!isDone()}
                    onClick={() => {
                      if (isDone()) setStep(stepNum as 1 | 2 | 3 | 4)
                    }}
                    class="w-full text-left flex items-center gap-3 text-[11.25px] font-semibold uppercase tracking-[0.06em] transition-colors"
                    classList={{
                      'text-[#242424] cursor-default': isActive(),
                      'text-[#a133ff] hover:opacity-75 cursor-pointer': isDone(),
                      'text-[#b7b6b4] cursor-default': !isActive() && !isDone(),
                    }}
                  >
                    <span>{item.num}</span>
                    <span>{item.title}</span>
                  </button>
                  <Show when={isActive()}>
                    <p class="mt-4 w-[215px] text-[13.1333px] leading-[1.35] text-[#242424]">
                      {item.desc}
                    </p>
                  </Show>
                </div>
              )
            }}
          </For>
        </aside>

        {/* Step 01: Exact 1:1 powa.snp.agency/donate-&-create DOM coords on 1520x848; fluid flex-col on <1024px */}
        <Show when={step() === 1}>
          <main
            ref={stageRef}
            class="relative flex-1 min-h-0 w-full flex flex-col items-center justify-between px-4 pb-2 lg:block lg:p-0 lg:h-full will-change-transform"
          >
            {/* Center Canvas Stage (fluid on <1024px, exact absolute coords on >=1024px) */}
            <div class="relative flex-1 min-h-0 w-full flex items-center justify-center lg:block lg:w-full lg:h-full">
              {/* Exact official 788x308 P [female symbol O 5% opacity] WA SVG at [391, 280, 739, 288] */}
              <svg
                data-donate-enter
                class="hidden lg:block absolute left-[391px] top-[280px] w-[739px] h-[288px] z-0 select-none pointer-events-none will-change-transform"
                viewBox="0 0 788 308"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M666.608 117.057H716.713L691.529 44.4885L666.608 117.057ZM728.787 155.877H654.552L645.444 182.921H595.339L662.59 4.29968H720.469L788 182.921H737.878L728.77 155.877H728.787Z"
                  fill="#A133FF"
                />
                <path
                  d="M83.3436 43.1372H46.0856V83.3085H83.3436C95.6635 83.3085 104.789 75.5515 104.789 63.4949C104.789 51.4382 95.6811 43.1372 83.3436 43.1372ZM0 4.29968H89.5036C129.71 4.29968 151.682 31.3438 151.682 63.7581C151.682 96.1725 129.71 122.409 89.5036 122.409H46.0856V182.938H0V4.29968Z"
                  fill="#A133FF"
                />
                <path
                  d="M581.089 4.29968L541.655 122.778L511.276 4.29968H475.141L444.763 122.778L405.329 4.29968H355.224L422.475 182.921H465.77L493.2 69.5671L520.648 182.921H563.943L631.193 4.29968H581.089Z"
                  fill="#A133FF"
                />
                <path
                  d="M211.123 96.348C211.123 64.7234 231.85 42.6283 261.509 42.6283C291.168 42.6283 311.894 64.7234 311.894 96.348C311.894 127.973 291.168 150.068 261.509 150.068C231.85 150.068 211.123 127.973 211.123 96.348ZM360.98 96.348C360.98 40.6101 319.984 6.10352e-05 261.526 6.10352e-05C203.068 6.10352e-05 162.405 40.6277 162.405 96.348C162.405 145.206 193.767 182.816 241.484 191.029V228.743H201.173V269.862H241.484V307.647H282.621V269.862H322.213V228.743H282.621V190.836C329.619 182.219 360.98 144.82 360.98 96.348Z"
                  fill="#A133FF"
                  fill-opacity="0.05"
                />
              </svg>

              {/* Mobile & Tablet-only centered Venus symbol (<1024px) */}
              <svg
                data-donate-enter
                class="block lg:hidden absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[210px] sm:w-[260px] h-auto max-h-[82%] z-0 select-none pointer-events-none will-change-transform"
                viewBox="160 0 205 310"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M211.123 96.348C211.123 64.7234 231.85 42.6283 261.509 42.6283C291.168 42.6283 311.894 64.7234 311.894 96.348C311.894 127.973 291.168 150.068 261.509 150.068C231.85 150.068 211.123 127.973 211.123 96.348ZM360.98 96.348C360.98 40.6101 319.984 6.10352e-05 261.526 6.10352e-05C203.068 6.10352e-05 162.405 40.6277 162.405 96.348C162.405 145.206 193.767 182.816 241.484 191.029V228.743H201.173V269.862H241.484V307.647H282.621V269.862H322.213V228.743H282.621V190.836C329.619 182.219 360.98 144.82 360.98 96.348Z"
                  fill="#A133FF"
                  fill-opacity="0.06"
                />
              </svg>

              {/* Exact 390x488 transparent canvas at [438, 167] on desktop, responsive aspect-[4/5] on mobile/tablet */}
              <div class="relative z-10 h-full max-h-[400px] sm:max-h-[488px] aspect-[4/5] w-auto max-w-full lg:absolute lg:left-[438px] lg:top-[167px] lg:w-[390px] lg:h-[488px] lg:max-h-none">
                {/* Tooltip arrow SVG (59x48) + "Draw your symbol here" — exact [533, 225] on desktop, anchored to canvas on mobile */}
                <div
                  ref={tooltipRef}
                  class="absolute left-2 -top-6 lg:left-[95px] lg:top-[58px] z-20 flex items-start gap-2 select-none pointer-events-none transition-opacity duration-300"
                  style={{ opacity: hasDrawing() ? 0 : 1 }}
                >
                  <svg width="59" height="48" viewBox="0 0 59 48" fill="none" aria-hidden="true">
                    <path
                      d="M57.3111 7.97536C57.8498 7.85372 58.188 7.3184 58.0663 6.77967C57.9447 6.24095 57.4094 5.90283 56.8706 6.02447L57.3111 7.97536ZM23.0913 24.9998L22.8951 24.0192L23.0913 24.9998ZM3.09221 6.99992L3.8732 7.62445L3.09221 6.99992ZM42.6317 47.888C43.1222 48.1419 43.7256 47.9501 43.9795 47.4597L48.1175 39.4674C48.3714 38.9769 48.1797 38.3735 47.6892 38.1196C47.1988 37.8656 46.5953 38.0574 46.3414 38.5478L42.6632 45.6521L35.5589 41.974C35.0685 41.72 34.4651 41.9118 34.2111 42.4022C33.9572 42.8927 34.1489 43.4961 34.6394 43.75L42.6317 47.888ZM56.8706 6.02447C48.8633 7.8324 44.5749 11.6071 40.2028 15.2297C35.8723 18.8179 31.402 22.3178 22.8951 24.0192L23.2874 25.9804C32.2798 24.1818 37.0593 20.4317 41.4788 16.7698C45.8567 13.1424 49.8184 9.6671 57.3111 7.97536L56.8706 6.02447ZM22.8951 24.0192C16.6197 25.2744 12.1453 25.0462 9.0138 24.0213C5.91223 23.0062 4.08579 21.1982 3.07635 19.1567C2.05312 17.0873 1.837 14.7076 2.10538 12.5516C2.37624 10.3757 3.12271 8.56295 3.8732 7.62445L2.31121 6.37538C1.26241 7.68692 0.421677 9.8867 0.120696 12.3045C-0.18277 14.7423 0.0446175 17.5376 1.28354 20.0432C2.53625 22.5766 4.79057 24.7435 8.39169 25.9221C11.9629 27.0909 16.8131 27.2753 23.2874 25.9804L22.8951 24.0192ZM3.8732 7.62445C5.38592 5.73277 7.46319 4.04093 9.93396 3.31046C12.3674 2.59105 15.2831 2.77232 18.5956 4.79141C21.94 6.82996 25.7061 10.7563 29.7075 17.5616C33.7044 24.3591 37.9025 33.9715 42.1385 47.3028L44.0446 46.6971C39.7808 33.2785 35.5287 23.516 31.4316 16.5479C27.3391 9.58762 23.3673 5.35767 19.6365 3.08365C15.8739 0.79018 12.377 0.502621 9.36694 1.39253C6.39426 2.27138 3.99721 4.26701 2.31121 6.37538L3.8732 7.62445Z"
                      fill="#A133FF"
                    />
                  </svg>
                  <span class="text-[#a133ff] text-[13.1333px] font-normal leading-[1.15] text-center -mt-1">
                    Draw your<br />symbol here
                  </span>
                </div>

                <canvas
                  ref={canvasRef}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  class="w-full h-full touch-none cursor-crosshair"
                />
              </div>
            </div>

            {/* Exact DrawControl bottom toolbar: compact 1-row on <1024px, [526, 758, 469, 53] on desktop */}
            <div class="relative shrink-0 lg:absolute lg:left-[526px] lg:top-[758px] z-30 grid grid-cols-[44px_1fr_1fr_44px] lg:grid-cols-[53px_182px_182px_52px] w-full max-w-[469px] lg:w-[469px] h-[48px] lg:h-[53px] bg-white border border-black/10 lg:border-0">
              {/* Reset */}
              <button
                type="button"
                aria-label="Reset kanvas"
                onClick={handleResetCanvas}
                class="h-full flex items-center justify-center border-r border-black/10 hover:bg-[#f6ebff] transition-colors cursor-pointer"
              >
                <RotateCcw class="w-[13px] h-[13px] text-[#242424]" />
              </button>

              {/* BRUSH selector — exact 182x53 cell on desktop, fluid on mobile */}
              <div class="relative h-full border-r border-black/10">
                <button
                  type="button"
                  onClick={() => {
                    setIsEraser(false)
                    setBrushMenuOpen((prev) => !prev)
                  }}
                  class="w-full h-full px-2.5 sm:px-3 lg:pl-[16px] lg:pr-[10px] flex items-center justify-between gap-1 text-[10px] sm:text-[11.25px] font-normal uppercase tracking-[0.04em] cursor-pointer transition-colors"
                  classList={{
                    'bg-[#f6ebff]': brushMenuOpen() || !isEraser(),
                    'bg-white': isEraser() && !brushMenuOpen(),
                  }}
                >
                  <span>BRUSH</span>
                  <img
                    src={activeBrushMeta().image}
                    alt={activeBrushMeta().label}
                    class="w-[56px] sm:w-[72px] lg:w-[88px] h-[30px] lg:h-[38px] object-contain"
                  />
                </button>

                <Show when={brushMenuOpen()}>
                  <div class="absolute left-0 right-0 bottom-full z-50 bg-white border border-black/10">
                    <For each={POWA_BRUSHES}>
                      {(opt) => (
                        <button
                          type="button"
                          onClick={() => {
                            setBrushKind(opt.id)
                            setIsEraser(false)
                            setBrushMenuOpen(false)
                          }}
                          class="w-full h-[48px] lg:h-[53px] px-2.5 sm:px-3 lg:pl-[16px] lg:pr-[10px] flex items-center justify-between border-b border-black/10 last:border-b-0 hover:bg-[#f6ebff] cursor-pointer"
                          classList={{ 'bg-[#f6ebff]/60': brushKind() === opt.id }}
                        >
                          <span class="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6b6b6b]">
                            {opt.label.split(' ')[0]}
                          </span>
                          <img
                            src={opt.image}
                            alt={opt.label}
                            class="w-[56px] sm:w-[72px] lg:w-[88px] h-[30px] lg:h-[38px] object-contain"
                          />
                        </button>
                      )}
                    </For>
                  </div>
                </Show>
              </div>

              {/* WEIGHT slider — exact 182x53 cell on desktop, fluid on mobile */}
              <div class="h-full px-2.5 sm:px-3 lg:px-[16px] flex items-center justify-between gap-1.5 sm:gap-2 border-r border-black/10">
                <span class="text-[10px] sm:text-[11.25px] font-normal uppercase tracking-[0.04em] shrink-0">
                  WEIGHT
                </span>
                <input
                  type="range"
                  min="5"
                  max="25"
                  value={weight()}
                  onInput={(e) => setWeight(Number(e.currentTarget.value))}
                  class="w-full max-w-[78px] min-w-[44px] accent-[#000000] cursor-pointer"
                  aria-label="Brush weight"
                />
              </div>

              {/* Eraser — exact 53x53 cell */}
              <button
                type="button"
                aria-label="Eraser"
                onClick={() => setIsEraser((prev) => !prev)}
                class="h-full flex items-center justify-center transition-colors cursor-pointer"
                classList={{
                  'bg-[#242424] text-white': isEraser(),
                  'text-[#242424] hover:bg-[#f6ebff]': !isEraser(),
                }}
              >
                <Eraser class="w-[14px] h-[14px]" />
              </button>
            </div>
          </main>
        </Show>

      {/* STEP 02 — SIGN THE PLEDGE */}
      <Show when={step() === 2}>
        <main
          ref={stageRef}
          class="relative flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-6 lg:pb-20 will-change-transform select-none"
        >
          <div class="flex flex-col items-center text-center uppercase font-extrabold italic text-[#a133ff] leading-[0.88] tracking-[-0.02em]">
            <div class="flex items-center justify-center gap-2 sm:gap-5 text-[clamp(2.25rem,9.5vw,3.5rem)] sm:text-[72px] lg:text-[116px]">
              <span>I,(</span>
              <div class="flex flex-col items-center not-italic font-normal tracking-normal px-1 sm:px-4">
                <span class="text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.08em] text-[#242424] mb-1.5 sm:mb-2 whitespace-nowrap">
                  ADD YOUR NAME TO THE PROTEST
                </span>
                <input
                  type="text"
                  disabled={isAnonymous()}
                  placeholder={isAnonymous() ? 'Anonymous' : 'Sign your name'}
                  value={donorName()}
                  onInput={(e) => setDonorName(e.currentTarget.value)}
                  class="w-[140px] sm:w-[240px] lg:w-[280px] bg-transparent border-b border-black/25 pb-1.5 text-center text-[15px] sm:text-[20px] font-semibold italic text-[#242424] placeholder:text-[#b7b6b4] focus:outline-none focus:border-[#a133ff]"
                />
              </div>
              <span>)</span>
            </div>
            <div class="text-[clamp(2.25rem,9.5vw,3.5rem)] sm:text-[72px] lg:text-[116px]">PLEDGE TO STAND</div>
            <div class="text-[clamp(2.25rem,9.5vw,3.5rem)] sm:text-[72px] lg:text-[116px]">AGAINST WOMEN</div>
            <div class="text-[clamp(2.25rem,9.5vw,3.5rem)] sm:text-[72px] lg:text-[116px]">ABUSE IN SA.</div>
          </div>

          <div class="relative mt-8 px-2 flex flex-col items-center text-center gap-1 lg:absolute lg:bottom-[42px] lg:right-[220px] lg:items-end lg:text-right lg:mt-0 lg:px-0 z-20">
            <label class="flex items-start sm:items-center gap-2.5 text-[11px] sm:text-[12px] text-[#242424] cursor-pointer text-left">
              <input
                type="checkbox"
                checked={pledgeAccepted()}
                onChange={(e) => setPledgeAccepted(e.currentTarget.checked)}
                class="accent-[#a133ff] w-3.5 h-3.5 shrink-0 mt-0.5 sm:mt-0"
              />
              <span>
                By choosing to sign my name, I accept POWA&apos;s{' '}
                <a href="/terms" class="underline underline-offset-2">
                  Terms and Condition
                </a>{' '}
                and{' '}
                <a href="/privacy" class="underline underline-offset-2">
                  Privacy Policy
                </a>
              </span>
            </label>
            <Show when={pledgeError()}>
              <p
                ref={pledgeErrorRef}
                class="text-[11px] text-[#ff4b55] font-medium will-change-transform"
              >
                Please accept the Terms and Condition and Privacy Policy to continue.
              </p>
            </Show>
          </div>
        </main>
      </Show>

      {/* STEP 03 — DONATE TO THE CAUSE */}
      <Show when={step() === 3}>
        <main
          ref={stageRef}
          class="relative flex-1 flex items-start lg:items-center justify-center px-4 sm:px-6 lg:pl-[280px] lg:pr-12 pt-4 pb-6 lg:pb-24 will-change-transform"
        >
          <div class="w-full max-w-[920px] flex flex-col lg:flex-row items-start justify-between gap-10">
            {/* Left / Center Copy & Presets */}
            <div class="flex-1 max-w-[480px] flex flex-col">
              <h1 class="font-extrabold uppercase text-[#a133ff] text-[36px] sm:text-[46px] leading-[0.94] tracking-[-0.02em]">
                MAKE A DONATION
                <br />
                TO POWA AND
                <br />
                PROTECT WOMEN
                <br />
                BY DESIGN.
              </h1>

              <p class="mt-5 text-[12.5px] sm:text-[13px] leading-[1.45] text-[#242424]">
                Your donation to POWA directly supports women experiencing gender-based violence, providing them with essential services, legal support and safe shelter. Every contribution makes a significant impact, no matter the size. Your donation and support can be the difference between fear and safety, struggle and empowerment.
              </p>

              <div class="mt-10 flex flex-col gap-6">
                <div class="flex flex-wrap items-center gap-6 sm:gap-9">
                  <For each={[
                    { label: 'Rp50rb', value: 50000 },
                    { label: 'Rp100rb', value: 100000 },
                    { label: 'Rp250rb', value: 250000 },
                  ]}>
                    {(preset) => (
                      <button
                        type="button"
                        onClick={() => {
                          setAmount(preset.value)
                          setCustomAmount('')
                          setAmountChosen(true)
                        }}
                        class="whitespace-nowrap font-extrabold text-[26px] sm:text-[32px] leading-none tracking-[-0.02em] text-[#a133ff] pb-1 border-b-2 cursor-pointer transition-all"
                        classList={{
                          'opacity-100 border-[#a133ff]': amountChosen() && !customAmount() && amount() === preset.value,
                          'opacity-45 border-transparent hover:opacity-80': !amountChosen() || Boolean(customAmount()) || amount() !== preset.value,
                        }}
                      >
                        {preset.label}
                      </button>
                    )}
                  </For>
                </div>

                <div class="flex flex-col items-start gap-1.5">
                  <span class="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#242424]">
                    ATAU MASUKKAN NOMINAL LAIN (RP)
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Rp 150.000"
                    value={customAmount() ? `Rp ${Number(customAmount()).toLocaleString('id-ID')}` : ''}
                    onKeyDown={(e) => {
                      if (
                        e.ctrlKey ||
                        e.metaKey ||
                        ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)
                      ) {
                        return
                      }
                      if (!/^\d$/.test(e.key)) {
                        e.preventDefault()
                      }
                    }}
                    onInput={(e) => {
                      const val = e.currentTarget.value.replace(/\D/g, '')
                      setCustomAmount(val)
                      setAmountChosen(Boolean(val))
                    }}
                    class="w-full max-w-[320px] bg-transparent border-b border-black/25 pb-1.5 text-[26px] sm:text-[32px] font-extrabold leading-none tracking-[-0.02em] text-[#242424] placeholder:text-[#b7b6b4] focus:outline-none focus:border-[#a133ff] tabular-nums"
                  />
                </div>
              </div>

              <p class="mt-2 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#242424]">
                YOUR DONATION SUPPORTS PROVIDING ESSENTIAL SERVICES, LEGAL SUPPORT AND SAFE SHELTER
              </p>

              <p class="mt-5 text-[12px] leading-[1.45] text-[#242424]">
                Not sure how much to donate? You can make a donation of any size; every contribution helps our mission.
              </p>

              <label class="mt-8 flex items-center gap-2.5 text-[12px] text-[#242424] cursor-pointer">
                <input
                  type="checkbox"
                  checked={pledgeAccepted()}
                  onChange={(e) => setPledgeAccepted(e.currentTarget.checked)}
                  class="accent-[#a133ff] w-4 h-4 rounded-full shrink-0"
                />
                <span>I have donated via EFT or QR Code.</span>
              </label>
            </div>

            {/* Right Bank / QR Card (muncul setelah user pilih/isi nominal) */}
            <Show when={amountChosen() && finalAmount() > 0}>
              <div class="w-full lg:w-[270px] shrink-0 bg-white border border-black/10 flex flex-col">
                <div class="p-6 min-h-[200px] flex flex-col items-center justify-center border-b border-black/10">
                  <Show
                    when={!qrLoading()}
                    fallback={
                      <div class="flex flex-col items-center gap-2.5 py-6">
                        <div class="w-8 h-8 border-2 border-[#a133ff] border-t-transparent rounded-full animate-spin" />
                        <span class="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6b6b6b]">
                          Memuat QRIS...
                        </span>
                      </div>
                    }
                  >
                    <div class="p-2.5 bg-white border border-black/10 rounded-lg">
                      <Show
                        when={qrUrl().startsWith('http')}
                        fallback={
                          <svg
                            viewBox="0 0 21 21"
                            class="w-40 h-40 text-[#242424]"
                            fill="currentColor"
                            aria-label="QRIS Code"
                          >
                            <path d="M0 0h7v7H0V0zm1 1v5h5V1H1zm1 1h3v3H2V2zm12-2h7v7h-7V0zm1 1v5h5V1h-5zm1 1h3v3h-3V2zM0 14h7v7H0v-7zm1 1v5h5v-5H1zm1 1h3v3H2v-3zM9 0h2v2H9V0zm2 2h2v2h-2V2zM9 4h2v2H9V4zm2 2h2v2h-2V6zM9 8h4v2H9V8zm-9 1h2v2H0V9zm3 0h3v2H3V9zm4 0h1v3H7V9zm7 0h2v2h-2V9zm3 0h4v2h-4V9zm-8 3h2v2H9v-2zm3 0h2v3h-2v-3zm3 2h2v2h-2v-2zm3-2h3v2h-3v-2zm-9 3h2v2H9v-2zm0 3h2v3H9v-3zm3 0h3v2h-3v-2zm4 0h2v3h-2v-3zm3 0h2v2h-2v-2zm-3-3h2v2h-2v-2zm3 2h2v2h-2v-2z" />
                          </svg>
                        }
                      >
                        <img
                          src={qrUrl()}
                          alt="Midtrans Sandbox QRIS"
                          class="w-40 h-40 object-contain"
                        />
                      </Show>
                    </div>
                    <span class="mt-3 text-[15px] font-extrabold tabular-nums text-[#a133ff]">
                      {formatRupiah(finalAmount())}
                    </span>
                    <span class="mt-0.5 text-[10px] font-medium uppercase tracking-[0.06em] text-[#6b6b6b]">
                      Scan QRIS untuk membayar
                    </span>
                  </Show>
                </div>

              <div class="p-5 flex flex-col gap-4 text-[10px] uppercase tracking-[0.04em]">
                <div>
                  <div class="text-[#6b6b6b]">ACCOUNT NAME:</div>
                  <div class="mt-0.5 font-semibold text-[#242424]">PEOPLE OPPOSING WOMEN ABUSE</div>
                </div>
                <div>
                  <div class="text-[#6b6b6b]">BANK:</div>
                  <div class="mt-0.5 font-semibold text-[#242424]">STANDARD BANK</div>
                </div>
                <div>
                  <div class="text-[#6b6b6b]">ACCOUNT NUMBER:</div>
                  <div class="mt-0.5 font-semibold text-[#242424]">10249864663</div>
                </div>
                <div>
                  <div class="text-[#6b6b6b]">BRANCH:</div>
                  <div class="mt-0.5 font-semibold text-[#242424]">JOHANNESBURG</div>
                </div>
              </div>
              </div>
            </Show>
          </div>
        </main>
      </Show>

      {/* STEP 04 — SHARE YOUR SYMBOL (CongratulationsScreen) */}
      <Show when={step() === 4}>
        <main ref={stageRef} class="relative flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 lg:pb-24 text-center will-change-transform">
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

        {/* Bottom Right NEXT STEP Button (exact 137x46 @ bottom 38px right 45px on desktop, in-flow full-width on <1024px) */}
        <Show when={step() < 4}>
          <div class="relative shrink-0 w-full max-w-[469px] mx-auto px-4 pb-4 pt-1 flex justify-end lg:w-auto lg:max-w-none lg:mx-0 lg:p-0 lg:absolute lg:bottom-[38px] lg:right-[45px] z-30">
            <button
              ref={nextBtnRef}
              type="button"
              disabled={step() === 1 && !hasDrawing()}
              onClick={() => {
                if (nextBtnRef) {
                  gsap.fromTo(
                    nextBtnRef,
                    { scale: 0.88 },
                    { scale: 1, duration: 0.32, ease: 'back.out(2.8)', overwrite: 'auto' },
                  )
                }
                handleNextStep()
              }}
              class="w-full lg:w-auto min-w-[137px] h-[46px] px-6 rounded-[56.25px] text-[13.1333px] font-semibold uppercase tracking-[0.08em] transition-colors duration-200 whitespace-nowrap"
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
    </div>
  )
}
