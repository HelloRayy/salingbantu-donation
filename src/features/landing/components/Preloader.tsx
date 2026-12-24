import { For, createSignal, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'

const PRELOADER_IMAGES = [
  '/assets/powa/preloader-1.webp',
  '/assets/powa/preloader-2.webp',
  '/assets/powa/preloader-3.webp',
  '/assets/powa/preloader-4.webp',
  '/assets/powa/preloader-5.webp',
  '/assets/powa/preloader-6.webp',
  '/assets/powa/preloader-7.webp',
  '/assets/powa/preloader-8.webp',
]

export function Preloader(props: { onComplete?: () => void }) {
  const [percent, setPercent] = createSignal(0)
  const [frame, setFrame] = createSignal(0)
  const [hidden, setHidden] = createSignal(false)
  let rootRef: HTMLDivElement | undefined

  onMount(() => {
    const progress = { val: 0 }
    const tl = gsap.timeline({
      onComplete: () => {
        setHidden(true)
        props.onComplete?.()
      },
    })

    tl.to(progress, {
      val: 100,
      duration: 1.35,
      ease: 'power2.inOut',
      onUpdate: () => {
        const current = Math.round(progress.val)
        setPercent(current)
        const nextFrame = Math.min(
          PRELOADER_IMAGES.length - 1,
          Math.floor((current / 100) * PRELOADER_IMAGES.length),
        )
        setFrame(nextFrame)
      },
    })

    if (rootRef) {
      tl.to(rootRef, {
        yPercent: -100,
        duration: 0.65,
        ease: 'power3.in',
      })
    }

    onCleanup(() => {
      tl.kill()
    })
  })

  return (
    <div
      ref={rootRef}
      aria-hidden={hidden()}
      class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f6f4f2] text-[#242424] will-change-transform"
      style={{ display: hidden() ? 'none' : 'flex' }}
    >
      <div class="relative w-56 sm:w-72 aspect-[3/4] overflow-hidden rounded-sm bg-[#e7e5e4]">
        <For each={PRELOADER_IMAGES}>
          {(src, idx) => (
            <img
              src={src}
              alt=""
              class="absolute inset-0 h-full w-full object-cover transition-opacity duration-75"
              style={{ opacity: frame() === idx() ? 1 : 0 }}
            />
          )}
        </For>
      </div>

      <div class="mt-6 flex items-baseline gap-1 font-bold tracking-tight tabular-nums">
        <span class="text-4xl sm:text-5xl text-[var(--campaign-accent)]">
          {String(percent()).padStart(2, '0')}
        </span>
        <span class="text-lg text-[#404040]">%</span>
      </div>
      <p class="mt-2 text-xs uppercase tracking-[0.2em] text-[#404040]">
        SalingBantu — Memuat Kampanye
      </p>
    </div>
  )
}
