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
      duration: 1.4,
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
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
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
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#f6f4f2] overflow-hidden"
      style={{ display: hidden() ? 'none' : 'flex' }}
    >
      {/* WaterfallImageAnimation frames */}
      <div class="absolute inset-0">
        <For each={PRELOADER_IMAGES}>
          {(src, idx) => (
            <div
              class="absolute inset-0 transition-opacity duration-75"
              style={{ opacity: frame() === idx() ? 1 : 0 }}
            >
              <img
                src={src}
                alt="WaterfallImageAnimation"
                class="h-full w-full object-cover"
              />
            </div>
          )}
        </For>
      </div>

      {/* Centered percentage matching PreloaderScreen_percentWrap */}
      <div class="relative z-10 text-center">
        <div class="inline-flex items-baseline font-black tracking-tight tabular-nums text-white drop-shadow-md">
          <span class="text-6xl sm:text-8xl leading-none">{percent()}%</span>
        </div>
      </div>
    </div>
  )
}
