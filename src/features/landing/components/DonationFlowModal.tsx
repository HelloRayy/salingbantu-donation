import { For, Show, createEffect, createSignal, onCleanup, onMount } from 'solid-js'
import { RotateCcw, Check, X } from 'lucide-solid'
import { formatRupiah, generateTransactionCode } from '~/lib/utils'

export interface DonationFlowModalProps {
  open: boolean
  campaignTitle?: string
  onClose: () => void
  onSuccess?: (payload: { amount: number; donorName: string; code: string }) => void
}

const PRESET_AMOUNTS = [25_000, 50_000, 100_000, 250_000]
const BRUSH_COLORS = ['#a133ff', '#242424', '#004fe4']

export function DonationFlowModal(props: DonationFlowModalProps) {
  const [step, setStep] = createSignal<1 | 2 | 3 | 4>(1)
  const [brushColor, setBrushColor] = createSignal('#a133ff')
  const [brushSize, setBrushSize] = createSignal(8)
  const [amount, setAmount] = createSignal(50_000)
  const [customAmount, setCustomAmount] = createSignal('')
  const [donorName, setDonorName] = createSignal('')
  const [isAnonymous, setIsAnonymous] = createSignal(false)
  const [txCode, setTxCode] = createSignal('')

  let canvasRef: HTMLCanvasElement | undefined
  let drawing = false

  const clearCanvas = () => {
    if (!canvasRef) return
    const ctx = canvasRef.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvasRef.width, canvasRef.height)
  }

  const resetFlow = () => {
    setStep(1)
    setAmount(50_000)
    setCustomAmount('')
    setDonorName('')
    setIsAnonymous(false)
    setTxCode('')
    clearCanvas()
  }

  createEffect(() => {
    if (props.open) {
      resetFlow()
    }
  })

  onMount(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && props.open) props.onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    onCleanup(() => window.removeEventListener('keydown', onKeyDown))
  })

  const getPos = (e: PointerEvent) => {
    if (!canvasRef) return { x: 0, y: 0 }
    const rect = canvasRef.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvasRef.width,
      y: ((e.clientY - rect.top) / rect.height) * canvasRef.height,
    }
  }

  const onPointerDown = (e: PointerEvent) => {
    if (!canvasRef) return
    const ctx = canvasRef.getContext('2d')
    if (!ctx) return
    drawing = true
    canvasRef.setPointerCapture(e.pointerId)
    const { x, y } = getPos(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.strokeStyle = brushColor()
    ctx.lineWidth = brushSize()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }

  const onPointerMove = (e: PointerEvent) => {
    if (!drawing || !canvasRef) return
    const ctx = canvasRef.getContext('2d')
    if (!ctx) return
    const { x, y } = getPos(e)
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const onPointerUp = () => {
    drawing = false
  }

  const finalAmount = () => {
    const parsed = Number(customAmount().replace(/\D/g, ''))
    return parsed > 0 ? parsed : amount()
  }

  const handleGoToQris = (e: Event) => {
    e.preventDefault()
    if (finalAmount() < 1000) return
    setTxCode(generateTransactionCode())
    setStep(3)
  }

  const handleSimulatePaid = () => {
    const displayDonor = isAnonymous() || !donorName().trim() ? 'Anonim' : donorName().trim()
    setStep(4)
    props.onSuccess?.({
      amount: finalAmount(),
      donorName: displayDonor,
      code: txCode(),
    })
  }

  return (
    <Show when={props.open}>
      <div
        role="dialog"
        aria-modal="true"
        class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        onClick={() => props.onClose()}
      >
        <div
          class="relative w-full max-w-2xl bg-[#f6f4f2] text-[#242424] border border-[#242424]/15 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top bar */}
          <div class="px-6 py-4 border-b border-[#242424]/15 flex items-center justify-between gap-4">
            <div>
              <span class="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--campaign-accent)]">
                Langkah {step()} dari 4
              </span>
              <h3 class="text-sm sm:text-base font-bold tracking-tight">
                {props.campaignTitle ?? 'Kampanye Utama SalingBantu'}
              </h3>
            </div>
            <button
              type="button"
              aria-label="Tutup modal donasi"
              onClick={() => props.onClose()}
              class="w-9 h-9 rounded-full border border-[#242424]/20 hover:bg-[#242424] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          {/* Step 1: Interactive Symbol Canvas (POWA Create + Donate vibe) */}
          <Show when={step() === 1}>
            <div class="p-6 sm:p-8 flex flex-col gap-5">
              <div class="text-center">
                <h4 class="font-extrabold italic uppercase text-2xl sm:text-3xl leading-[0.9] tracking-[-0.02em]">
                  Buat Simbol Dukungan
                </h4>
                <p class="mt-2 text-xs sm:text-sm text-[#6b6b6b]">
                  Gambar simbol atau paraf dukunganmu di kanvas sebelum lanjut ke nominal donasi.
                </p>
              </div>

              <div class="relative mx-auto w-full max-w-[340px] aspect-square bg-white border border-[#242424]/20">
                <canvas
                  ref={canvasRef}
                  width={340}
                  height={340}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  class="w-full h-full touch-none cursor-crosshair"
                />
                <span class="pointer-events-none absolute bottom-2 right-3 text-[10px] uppercase tracking-[0.14em] text-[#adabaa]">
                  Gambar di sini
                </span>
              </div>

              {/* Brush controls */}
              <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Reset kanvas"
                    onClick={clearCanvas}
                    class="w-9 h-9 border border-[#242424]/20 bg-white hover:bg-[#e9e6e2] flex items-center justify-center cursor-pointer"
                  >
                    <RotateCcw class="w-4 h-4" />
                  </button>
                  <For each={BRUSH_COLORS}>
                    {(color) => (
                      <button
                        type="button"
                        aria-label={`Pilih warna ${color}`}
                        onClick={() => setBrushColor(color)}
                        class="w-7 h-7 rounded-full border-2 cursor-pointer transition-transform"
                        style={{
                          'background-color': color,
                          'border-color': brushColor() === color ? '#242424' : 'transparent',
                          transform: brushColor() === color ? 'scale(1.12)' : 'scale(1)',
                        }}
                      />
                    )}
                  </For>
                  <input
                    type="range"
                    min="3"
                    max="18"
                    value={brushSize()}
                    onInput={(e) => setBrushSize(Number(e.currentTarget.value))}
                    class="w-20 accent-[#a133ff] cursor-pointer ml-1"
                    aria-label="Ukuran kuas"
                  />
                </div>

                <div class="flex items-center gap-3 ml-auto">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    class="text-xs font-semibold uppercase tracking-[0.08em] text-[#6b6b6b] hover:text-[#242424] underline underline-offset-4 cursor-pointer"
                  >
                    Lewati
                  </button>
                  <button
                    type="button"
                    data-cursor-invert
                    onClick={() => setStep(2)}
                    class="px-6 py-3 rounded-[56.25px] bg-[var(--campaign-accent)] hover:bg-[#b35efd] text-white text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer transition-colors"
                  >
                    Lanjut Donasi →
                  </button>
                </div>
              </div>
            </div>
          </Show>

          {/* Step 2: Form Ringkas (Nominal + Nama/Anonim) */}
          <Show when={step() === 2}>
            <form onSubmit={handleGoToQris} class="p-6 sm:p-8 flex flex-col gap-5">
              <div>
                <h4 class="font-extrabold italic uppercase text-2xl sm:text-3xl leading-[0.9] tracking-[-0.02em]">
                  Pilih Nominal Donasi
                </h4>
                <div class="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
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
                          'bg-white text-[#242424] border-[#242424]/20 hover:border-[#242424]':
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
                  placeholder="Atau masukkan nominal lain (Rp)"
                  value={customAmount()}
                  onInput={(e) => setCustomAmount(e.currentTarget.value)}
                  class="mt-3 w-full px-4 py-3 bg-white border border-[#242424]/20 text-sm focus:outline-none focus:border-[#a133ff]"
                />
              </div>

              <div>
                <label class="block text-xs font-bold uppercase tracking-[0.1em] text-[#404040]">
                  Nama Donatur
                </label>
                <input
                  type="text"
                  disabled={isAnonymous()}
                  placeholder={isAnonymous() ? 'Tercatat sebagai Anonim' : 'Nama lengkap atau panggilan'}
                  value={donorName()}
                  onInput={(e) => setDonorName(e.currentTarget.value)}
                  class="mt-2 w-full px-4 py-3 bg-white border border-[#242424]/20 text-sm disabled:bg-[#e9e6e2] disabled:text-[#6b6b6b] focus:outline-none focus:border-[#a133ff]"
                />
                <label class="mt-3 inline-flex items-center gap-2 text-xs font-medium text-[#404040] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous()}
                    onChange={(e) => setIsAnonymous(e.currentTarget.checked)}
                    class="accent-[#a133ff] w-4 h-4"
                  />
                  Sembunyikan nama (donasi sebagai Anonim)
                </label>
              </div>

              <div class="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  class="text-xs font-semibold uppercase tracking-[0.08em] text-[#6b6b6b] hover:text-[#242424] underline underline-offset-4 cursor-pointer"
                >
                  ← Kembali
                </button>
                <button
                  type="submit"
                  data-cursor-invert
                  class="px-7 py-3.5 rounded-[56.25px] bg-[var(--campaign-accent)] hover:bg-[#b35efd] text-white text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer transition-colors"
                >
                  Tampilkan QRIS ({formatRupiah(finalAmount())})
                </button>
              </div>
            </form>
          </Show>

          {/* Step 3: QRIS Simulasi */}
          <Show when={step() === 3}>
            <div class="p-6 sm:p-8 flex flex-col items-center text-center gap-4">
              <span class="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--campaign-accent)]">
                QRIS Simulasi · {txCode()}
              </span>
              <h4 class="font-extrabold italic uppercase text-2xl sm:text-3xl leading-[0.9]">
                {formatRupiah(finalAmount())}
              </h4>

              {/* Clean SVG QR placeholder */}
              <div class="p-4 bg-white border border-[#242424]/20">
                <svg viewBox="0 0 120 120" class="w-40 h-40" aria-label="QRIS Simulasi">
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
                  <rect x="48" y="14" width="10" height="10" fill="#242424" />
                  <rect x="64" y="20" width="8" height="18" fill="#242424" />
                  <rect x="48" y="48" width="24" height="24" fill="#a133ff" />
                  <rect x="16" y="52" width="20" height="8" fill="#242424" />
                  <rect x="82" y="52" width="24" height="12" fill="#242424" />
                  <rect x="52" y="84" width="16" height="24" fill="#242424" />
                  <rect x="78" y="82" width="26" height="12" fill="#242424" />
                </svg>
              </div>

              <p class="text-xs text-[#6b6b6b] max-w-sm">
                Scan QRIS di atas atau tekan tombol di bawah untuk mensimulasikan pembayaran berhasil.
              </p>

              <div class="mt-2 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  class="text-xs font-semibold uppercase tracking-[0.08em] text-[#6b6b6b] underline underline-offset-4 cursor-pointer"
                >
                  Ubah Nominal
                </button>
                <button
                  type="button"
                  data-cursor-invert
                  onClick={handleSimulatePaid}
                  class="px-7 py-3.5 rounded-[56.25px] bg-[var(--campaign-accent)] hover:bg-[#b35efd] text-white text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer transition-colors"
                >
                  Simulasi Sudah Bayar
                </button>
              </div>
            </div>
          </Show>

          {/* Step 4: Terkonfirmasi */}
          <Show when={step() === 4}>
            <div class="p-8 sm:p-10 flex flex-col items-center text-center gap-4">
              <div class="w-12 h-12 rounded-full bg-[var(--campaign-accent)] text-white flex items-center justify-center">
                <Check class="w-6 h-6" />
              </div>
              <span class="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--campaign-accent)]">
                Terkonfirmasi · {txCode()}
              </span>
              <h4 class="font-extrabold italic uppercase text-2xl sm:text-3xl leading-[0.9]">
                Terima Kasih Atas Donasinya
              </h4>
              <p class="text-sm text-[#404040] max-w-md tabular-nums">
                Donasi sebesar <strong>{formatRupiah(finalAmount())}</strong> atas nama{' '}
                <strong>{isAnonymous() || !donorName().trim() ? 'Anonim' : donorName().trim()}</strong>{' '}
                sudah tercatat ke progres kampanye secara real-time.
              </p>
              <button
                type="button"
                onClick={() => props.onClose()}
                class="mt-3 px-7 py-3 rounded-[56.25px] bg-[#242424] hover:bg-black text-white text-xs font-semibold uppercase tracking-[0.08em] cursor-pointer"
              >
                Tutup &amp; Lihat Progres
              </button>
            </div>
          </Show>
        </div>
      </div>
    </Show>
  )
}
