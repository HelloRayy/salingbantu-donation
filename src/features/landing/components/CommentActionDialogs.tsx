import { createEffect, createSignal, onCleanup, onMount, Show, type JSX } from 'solid-js'

interface DialogShellProps {
  open: boolean
  title: string
  onClose: () => void
  children: JSX.Element
}

function DialogShell(props: DialogShellProps) {
  onMount(() => {
    if (typeof document === 'undefined') return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && props.open) props.onClose()
    }
    document.addEventListener('keydown', handleKey)
    onCleanup(() => document.removeEventListener('keydown', handleKey))
  })

  return (
    <Show when={props.open}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={props.title}
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] animate-[fadeIn_160ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none"
        onClick={(e) => {
          if (e.target === e.currentTarget) props.onClose()
        }}
      >
        <div class="w-full max-w-[420px] rounded-[18px] bg-white p-6 shadow-[0_24px_60px_rgba(0,0,0,0.2)]">
          {props.children}
        </div>
      </div>
    </Show>
  )
}

export interface ShareCommentDialogProps {
  open: boolean
  onClose: () => void
  onCopyLink: () => void
}

/**
 * Screen 1: Bagikan Komentar — hanya tombol Salin tautan.
 */
export function ShareCommentDialog(props: ShareCommentDialogProps) {
  const [copied, setCopied] = createSignal(false)

  createEffect(() => {
    if (!props.open) setCopied(false)
  })

  const handleCopy = () => {
    props.onCopyLink()
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <DialogShell open={props.open} title="Bagikan komentar" onClose={props.onClose}>
      <div class="flex items-start justify-between gap-3">
        <div>
          <h3 class="m-0 text-[18px] font-bold text-[#111111]">
            Bagikan komentar
          </h3>
          <p class="mt-1.5 mb-0 text-[14.5px] leading-[1.5] text-[#595c5b]">
            Salin tautan untuk membagikan komentar atau laporan ini.
          </p>
        </div>
        <button
          type="button"
          aria-label="Tutup dialog bagikan"
          onClick={props.onClose}
          class="w-9 h-9 rounded-full inline-flex items-center justify-center bg-[#f6f4f2] border-0 text-[#111111] cursor-pointer hover:bg-[#eceae6] active:scale-95 transition-colors shrink-0"
        >
          {/* HugeIcons: Cancel01 */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 5L5 19M5 5L19 19" />
          </svg>
        </button>
      </div>

      <div class="mt-5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleCopy}
          class="flex-1 min-h-[44px] rounded-[12px] bg-[#045d36] px-4 py-2.5 inline-flex items-center justify-center gap-2 text-[14.5px] font-semibold text-white border-0 cursor-pointer hover:bg-[#034025] active:scale-[0.98] transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2"
        >
          {/* HugeIcons: Link01 */}
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10 13.229C10.1416 13.4609 10.3097 13.6804 10.5042 13.8828C11.7117 15.1395 13.5522 15.336 14.9576 14.4722C15.218 14.3121 15.4634 14.1157 15.6872 13.8828L18.9266 10.5114C20.3578 9.02184 20.3578 6.60676 18.9266 5.11718C17.4953 3.62761 15.1748 3.62761 13.7435 5.11718L12.5 6.41154" />
            <path d="M14 10.771C13.8584 10.5391 13.6903 10.3196 13.4958 10.1172C12.2883 8.86051 10.4478 8.66402 9.04241 9.52782C8.78202 9.68789 8.53661 9.88427 8.31279 10.1172L5.07342 13.4886C3.64219 14.9782 3.64219 17.3932 5.07342 18.8828C6.50465 20.3724 8.82515 20.3724 10.2564 18.8828L11.5 17.5885" />
          </svg>
          <span>{copied() ? 'Tautan disalin' : 'Salin tautan'}</span>
        </button>
      </div>
    </DialogShell>
  )
}

export interface ReportCommentDialogProps {
  open: boolean
  commentAuthor: string
  onClose: () => void
  onSubmit: (reason: string) => void
}

/**
 * Screen 2: Laporkan Komentar — hanya textarea, tanpa pilihan radio/checkbox.
 */
export function ReportCommentDialog(props: ReportCommentDialogProps) {
  const [reason, setReason] = createSignal('')
  const [error, setError] = createSignal('')

  createEffect(() => {
    if (!props.open) {
      setReason('')
      setError('')
    }
  })

  const handleSubmit = () => {
    const trimmed = reason().trim()
    if (!trimmed) {
      setError('Tulis alasan singkat sebelum mengirim laporan')
      return
    }
    props.onSubmit(trimmed)
    props.onClose()
  }

  return (
    <DialogShell open={props.open} title="Laporkan komentar" onClose={props.onClose}>
      <div class="flex items-start gap-3">
        <div class="w-10 h-10 rounded-full bg-red-50 text-red-600 grid place-items-center shrink-0">
          {/* HugeIcons: Flag02 */}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 21V4" />
            <path d="M4 15C6.5 13 9.5 13 12 15C14.5 17 17.5 17 20 15V5C17.5 7 14.5 7 12 5C9.5 3 6.5 3 4 5" />
          </svg>
        </div>
        <div>
          <h3 class="m-0 text-[18px] font-bold text-[#111111]">
            Laporkan komentar
          </h3>
          <p class="mt-1 mb-0 text-[14px] leading-[1.5] text-[#595c5b]">
            Beri tahu kami masalah pada komentar dari <strong class="font-semibold text-[#111111]">{props.commentAuthor}</strong>.
          </p>
        </div>
      </div>

      <div class="mt-4">
        <textarea
          rows={4}
          value={reason()}
          onInput={(e) => {
            setReason(e.currentTarget.value)
            if (error()) setError('')
          }}
          placeholder="Tulis alasan laporan di sini..."
          class={`w-full resize-none rounded-[12px] border-0 p-3.5 text-[15px] leading-[1.5] text-[#111111] placeholder:text-[#595c5b] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
            error() ? 'bg-red-50' : 'bg-[#f6f4f2]'
          }`}
        />
        <Show when={error()}>
          <p class="mt-1.5 mb-0 text-[13px] font-medium text-red-600">{error()}</p>
        </Show>
      </div>

      <div class="mt-5 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={props.onClose}
          class="min-h-[44px] rounded-[12px] bg-[#f6f4f2] px-4 py-2 text-[14.5px] font-semibold text-[#111111] border-0 cursor-pointer hover:bg-[#eceae6] active:scale-[0.98] transition-colors"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          class="min-h-[44px] rounded-[12px] bg-red-600 px-5 py-2 text-[14.5px] font-semibold text-white border-0 cursor-pointer hover:bg-red-700 active:scale-[0.98] transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-red-600 focus-visible:outline-offset-2"
        >
          Kirim laporan
        </button>
      </div>
    </DialogShell>
  )
}

export interface DeleteCommentDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
}

/**
 * Screen 3: Hapus Komentar — konfirmasi destruktif merah.
 */
export function DeleteCommentDialog(props: DeleteCommentDialogProps) {
  return (
    <DialogShell open={props.open} title="Hapus komentar" onClose={props.onClose}>
      <div class="flex items-start gap-3">
        <div class="w-10 h-10 rounded-full bg-red-50 text-red-600 grid place-items-center shrink-0">
          {/* HugeIcons: Delete02 */}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19.5 5.5L18.8803 15.5251C18.7219 18.0864 18.6428 19.3671 18.0008 20.2879C17.6833 20.7431 17.2747 21.1273 16.8007 21.416C15.8421 22 14.559 22 11.9927 22C9.42312 22 8.1383 22 7.17905 21.4149C6.7048 21.1257 6.296 20.7408 5.97868 20.2848C5.33688 19.3626 5.25945 18.0801 5.10461 15.5152L4.5 5.5" />
            <path d="M3 5.5H21M16.0557 5.5L15.3731 4.09173C14.9196 3.15626 14.6928 2.68852 14.3017 2.39681C14.215 2.3321 14.1231 2.27454 14.027 2.2247C13.5939 2 13.0741 2 12.0345 2C10.9688 2 10.436 2 9.99568 2.23412C9.8981 2.28601 9.80498 2.3459 9.71729 2.41317C9.32164 2.7167 9.10063 3.20155 8.65861 4.17126L8.05292 5.5" />
          </svg>
        </div>
        <div>
          <h3 class="m-0 text-[18px] font-bold text-[#111111]">
            Hapus komentar?
          </h3>
          <p class="mt-1 mb-0 text-[14.5px] leading-[1.5] text-[#595c5b]">
            Komentar yang sudah dihapus tidak bisa dikembalikan lagi.
          </p>
        </div>
      </div>

      <div class="mt-6 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={props.onClose}
          class="min-h-[44px] rounded-[12px] bg-[#f6f4f2] px-4 py-2 text-[14.5px] font-semibold text-[#111111] border-0 cursor-pointer hover:bg-[#eceae6] active:scale-[0.98] transition-colors"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={() => {
            props.onConfirm()
            props.onClose()
          }}
          class="min-h-[44px] rounded-[12px] bg-red-600 px-5 py-2 text-[14.5px] font-semibold text-white border-0 cursor-pointer hover:bg-red-700 active:scale-[0.98] transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-red-600 focus-visible:outline-offset-2"
        >
          Hapus
        </button>
      </div>
    </DialogShell>
  )
}
