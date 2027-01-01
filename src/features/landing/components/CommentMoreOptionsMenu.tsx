import { createSignal, onCleanup, onMount, Show } from 'solid-js'

export interface CommentMoreOptionsMenuProps {
  commentAuthor: string
  isOwnComment?: boolean
  onShare: () => void
  onReport: () => void
  onDelete?: () => void
}

/**
 * Reusable popup menu ("More Options") for comment rows using HugeIcons strokes.
 */
export function CommentMoreOptionsMenu(props: CommentMoreOptionsMenuProps) {
  const [open, setOpen] = createSignal(false)
  let containerRef: HTMLDivElement | undefined

  const close = () => setOpen(false)

  onMount(() => {
    if (typeof document === 'undefined') return

    const handlePointerDown = (e: PointerEvent) => {
      if (!open()) return
      if (containerRef && !containerRef.contains(e.target as Node)) {
        close()
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open()) {
        close()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    onCleanup(() => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    })
  })

  return (
    <div ref={containerRef} class="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open()}
        aria-label={`Opsi lainnya untuk komentar ${props.commentAuthor}`}
        onClick={() => setOpen((prev) => !prev)}
        class="w-9 h-9 rounded-full inline-flex items-center justify-center bg-transparent border-0 text-[#525554] cursor-pointer transition-colors duration-150 hover:bg-[#f6f4f2] hover:text-[#111111] active:scale-95 focus-visible:outline-2 focus-visible:outline-[#045d36]"
      >
        {/* HugeIcons: MoreHorizontal */}
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M11.9959 12H12.0049" />
          <path d="M17.9998 12H18.0088" />
          <path d="M5.99981 12H6.00879" />
        </svg>
      </button>

      <Show when={open()}>
        <div
          role="menu"
          aria-label="Opsi komentar"
          class="absolute right-0 top-full mt-1.5 z-30 w-52 rounded-[14px] bg-white p-1.5 shadow-[0_12px_32px_rgba(17,17,17,0.12)] origin-top-right animate-[fadeIn_160ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              close()
              props.onShare()
            }}
            class="w-full min-h-[42px] px-3 py-2 rounded-[10px] flex items-center gap-2.5 bg-transparent border-0 text-left text-[14px] font-normal text-[#111111] cursor-pointer transition-colors duration-150 hover:bg-[#f6f4f2] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#045d36]"
          >
            {/* HugeIcons: Share01 */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M21 6.5C21 8.15685 19.6569 9.5 18 9.5C16.3431 9.5 15 8.15685 15 6.5C15 4.84315 16.3431 3.5 18 3.5C19.6569 3.5 21 4.84315 21 6.5Z" />
              <path d="M9 12C9 13.6569 7.65685 15 6 15C4.34315 15 3 13.6569 3 12C3 10.3431 4.34315 9 6 9C7.65685 9 9 10.3431 9 12Z" />
              <path d="M21 17.5C21 19.1569 19.6569 20.5 18 20.5C16.3431 20.5 15 19.1569 15 17.5C15 15.8431 16.3431 15 18 15C19.6569 15 21 15.8431 21 17.5Z" />
              <path d="M8.72852 10.7495L15.2285 7.75M8.72852 13.25L15.2285 16.2495" />
            </svg>
            <span>Bagikan</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              close()
              props.onReport()
            }}
            class="w-full min-h-[42px] px-3 py-2 rounded-[10px] flex items-center gap-2.5 bg-transparent border-0 text-left text-[14px] font-normal text-red-600 cursor-pointer transition-colors duration-150 hover:bg-red-50 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-red-600"
          >
            {/* HugeIcons: Flag02 */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M4 21V4" />
              <path d="M4 15C6.5 13 9.5 13 12 15C14.5 17 17.5 17 20 15V5C17.5 7 14.5 7 12 5C9.5 3 6.5 3 4 5" />
            </svg>
            <span>Laporkan komentar</span>
          </button>

          <Show when={props.isOwnComment && props.onDelete}>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                close()
                props.onDelete?.()
              }}
              class="w-full min-h-[42px] px-3 py-2 rounded-[10px] flex items-center gap-2.5 bg-transparent border-0 text-left text-[14px] font-normal text-red-600 cursor-pointer transition-colors duration-150 hover:bg-red-50 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-red-600"
            >
              {/* HugeIcons: Delete02 */}
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M19.5 5.5L18.8803 15.5251C18.7219 18.0864 18.6428 19.3671 18.0008 20.2879C17.6833 20.7431 17.2747 21.1273 16.8007 21.416C15.8421 22 14.559 22 11.9927 22C9.42312 22 8.1383 22 7.17905 21.4149C6.7048 21.1257 6.296 20.7408 5.97868 20.2848C5.33688 19.3626 5.25945 18.0801 5.10461 15.5152L4.5 5.5" />
                <path d="M3 5.5H21M16.0557 5.5L15.3731 4.09173C14.9196 3.15626 14.6928 2.68852 14.3017 2.39681C14.215 2.3321 14.1231 2.27454 14.027 2.2247C13.5939 2 13.0741 2 12.0345 2C10.9688 2 10.436 2 9.99568 2.23412C9.8981 2.28601 9.80498 2.3459 9.71729 2.41317C9.32164 2.7167 9.10063 3.20155 8.65861 4.17126L8.05292 5.5" />
              </svg>
              <span>Hapus komentar</span>
            </button>
          </Show>
        </div>
      </Show>
    </div>
  )
}
