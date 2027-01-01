import { For, Show, createSignal, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'

const WATERFALL_SOURCES = [
  '/assets/kalimantan/hero-2.avif',
  '/assets/powa/preloader-1.webp',
  '/assets/powa/preloader-2.webp',
  '/assets/powa/preloader-3.webp',
  '/assets/powa/preloader-4.webp',
  '/assets/powa/preloader-5.webp',
  '/assets/powa/preloader-6.webp',
  '/assets/powa/preloader-7.webp',
  '/assets/powa/preloader-8.webp',
]

function waitForImage(img: HTMLImageElement, done: () => void) {
  if (img.complete) {
    done()
    return
  }
  if (typeof img.decode === 'function') {
    img.decode().then(done, done)
  } else {
    img.addEventListener('load', done, { once: true })
    img.addEventListener('error', done, { once: true })
  }
}

export function Preloader(props: { onComplete?: () => void }) {
  const [percent, setPercent] = createSignal(0)
  const [done, setDone] = createSignal(false)
  let rootContainerRef: HTMLDivElement | undefined
  let bgPlaneRef: HTMLDivElement | undefined
  let waterfallRef: HTMLDivElement | undefined

  onMount(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPercent(100)
      setDone(true)
      props.onComplete?.()
      return
    }

    const progress = { current: 0 }
    let waterfallTween: gsap.core.Tween | undefined
    let waterfallTl: gsap.core.Timeline | undefined
    let percentTween: gsap.core.Tween | undefined
    let waterfallStarted = false
    let disposed = false

    const startWaterfall = () => {
      if (waterfallStarted || disposed) return
      waterfallStarted = true

      if (!waterfallRef) {
        setDone(true)
        props.onComplete?.()
        return
      }

      const items = Array.from(waterfallRef.children) as HTMLElement[]
      const [firstItem, ...restItems] = items
      const totalDuration = 0.6 * items.length
      const stagger = 0.12 * totalDuration

      waterfallTl = gsap
        .timeline({ paused: true })
        .to(restItems.reverse(), {
          '--p': 1,
          duration: totalDuration,
          ease: 'power3.in',
          stagger,
        })
        .add(() => {
          if (bgPlaneRef) {
            bgPlaneRef.style.opacity = '0'
          }
        }, `-=${totalDuration / 2}`)
        .to(
          firstItem,
          {
            '--p': 0,
            duration: totalDuration,
            ease: 'power3.in',
          },
          `-=${totalDuration}`,
        )

      waterfallTween = gsap.fromTo(
        waterfallTl,
        { progress: 0 },
        {
          progress: 1,
          ease: 'power2.out',
          duration: 2.1,
          onComplete: () => {
            props.onComplete?.()
            if (rootContainerRef) {
              gsap.to(rootContainerRef, {
                opacity: 0,
                duration: 0.3,
                ease: 'power2.out',
                onComplete: () => setDone(true),
              })
            } else {
              setDone(true)
            }
          },
        },
      )
    }

    const animatePercentTo = (target: number) => {
      percentTween?.kill()
      percentTween = gsap.to(progress, {
        current: target,
        duration: target === 1 ? 1.6 : 0.6,
        ease: 'power2.out',
        overwrite: 'auto',
        onUpdate: () => {
          if (bgPlaneRef) {
            bgPlaneRef.style.setProperty('--preloader-p', String(progress.current))
          }
          setPercent(Math.round(100 * progress.current))
        },
        onComplete: () => {
          if (progress.current >= 0.999) {
            progress.current = 1
            if (bgPlaneRef) bgPlaneRef.style.setProperty('--preloader-p', '1')
            setPercent(100)
            startWaterfall()
          }
        },
      })
    }

    // Track real decode/load progress of every waterfall image
    const imgs = waterfallRef
      ? Array.from(waterfallRef.querySelectorAll('img'))
      : []
    const total = Math.max(imgs.length, 1)
    let loadedCount = 0

    if (imgs.length === 0) {
      animatePercentTo(1)
    } else {
      imgs.forEach((img) => {
        waitForImage(img, () => {
          if (disposed) return
          loadedCount += 1
          animatePercentTo(loadedCount / total)
        })
      })
    }

    // Safety fallback so preloader never hangs if a network asset stalls
    const fallbackTimer = window.setTimeout(() => {
      if (!disposed && !waterfallStarted) {
        animatePercentTo(1)
      }
    }, 5000)

    onCleanup(() => {
      disposed = true
      window.clearTimeout(fallbackTimer)
      percentTween?.kill()
      waterfallTween?.kill()
      waterfallTl?.kill()
    })
  })

  return (
    <Show when={!done()}>
      <div
        ref={rootContainerRef}
        class="fixed inset-0 z-50 pointer-events-none"
      >
      {/* WaterfallImageAnimation — z-index: 1 */}
      <div
        ref={waterfallRef}
        class="absolute inset-0 w-full h-full z-[1] overflow-hidden"
      >
        <For each={WATERFALL_SOURCES}>
          {(src, idx) => (
            <div
              class="powa-wf-item absolute inset-0 w-full h-full bg-white overflow-hidden"
              style={{
                '--p': '-1',
                transform: 'translateY(calc(var(--p) * 100%))',
              }}
            >
              <img
                src={src}
                alt="WaterfallImageAnimation"
                class="w-full h-full object-cover"
                style={{
                  transform: 'translateY(calc(var(--p) * -10%))',
                }}
              />
              {idx() === 0 && (
                <div aria-hidden="true" class="absolute inset-0 pointer-events-none select-none">
                  <div class="absolute inset-0 bg-black/38" />
                  <div
                    class="absolute bottom-0 left-0 right-0 h-[63%]"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.65) 100%)',
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </For>
      </div>

      {/* PreloaderScreen_bgPlane — solid #242424 + sweeping bottom-left to bottom-right % */}
      <div
        ref={bgPlaneRef}
        class="absolute inset-0 bg-[#242424] pointer-events-auto"
        style={{ '--preloader-p': '0' }}
      >
        <div
          class="absolute h-full left-[max(0.625rem,7px)] right-[max(0.625rem,7px)] md:left-[max(0.9375rem,10.5px)] md:right-[max(0.9375rem,10.5px)] flex flex-col justify-start items-end md:justify-end md:items-start will-change-transform"
          style={{
            transform: 'translateX(calc(var(--preloader-p) * 100%))',
          }}
        >
          <div
            class="relative text-white font-extrabold italic tracking-[-0.02em] leading-none text-[max(4.75rem,53.2px)] md:text-[max(7.25rem,81.2px)] tabular-nums will-change-transform"
            style={{
              transform:
                'translateX(calc(-32% * (1 - var(--preloader-p)) + -100% * var(--preloader-p)))',
            }}
          >
            <span class="absolute right-0 top-0">{percent()}%</span>
            <span style={{ visibility: 'hidden' }}>00%</span>
          </div>
        </div>
      </div>
      </div>
    </Show>
  )
}
