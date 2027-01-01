import { createEffect, createSignal, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'

export interface FloatingDonateCtaProps {
  ready?: boolean
  onClick?: () => void
}

export function FloatingDonateCta(props: FloatingDonateCtaProps) {
  let ctaRef: HTMLButtonElement | undefined
  let hasAnimated = false
  const [hidden, setHidden] = createSignal(false)

  createEffect(() => {
    if (!props.ready || hasAnimated || !ctaRef) return
    hasAnimated = true

    gsap.fromTo(
      ctaRef,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.6, delay: 0.35, ease: 'power2.out' },
    )
  })

  onMount(() => {
    if (typeof window === 'undefined') return
    const doaSection = document.getElementById('doa-donatur')
    if (!doaSection) return

    const updateVisibility = () => {
      const rect = doaSection.getBoundingClientRect()
      // Hide FAB once user enters #doa-donatur or scrolls past it into the footer
      setHidden(rect.top <= window.innerHeight * 0.65)
    }

    window.addEventListener('scroll', updateVisibility, { passive: true })
    window.addEventListener('resize', updateVisibility)
    updateVisibility()

    onCleanup(() => {
      window.removeEventListener('scroll', updateVisibility)
      window.removeEventListener('resize', updateVisibility)
    })
  })

  return (
    <div
      class={`fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] sm:bottom-[38px] left-0 right-0 z-40 flex justify-center pointer-events-none transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
        hidden() ? 'opacity-0 translate-y-3' : 'opacity-100 translate-y-0'
      }`}
    >
      <button
        ref={ctaRef}
        type="button"
        tabIndex={hidden() ? -1 : 0}
        aria-hidden={hidden()}
        data-cursor-invert
        onClick={() => {
          if (ctaRef) {
            gsap.fromTo(
              ctaRef,
              { scale: 0.94 },
              { scale: 1, duration: 0.25, ease: 'back.out(2)', overwrite: 'auto' },
            )
          }
          props.onClick?.()
        }}
        class={`inline-flex items-center justify-center w-[216px] h-[46px] rounded-[56.25px] bg-[#ccf85e] hover:bg-[#d9fc7e] hover:scale-[1.04] active:scale-[0.97] text-[#111111] text-[13.1333px] font-bold uppercase leading-[1.1] tracking-[0.08em] transition-[background-color,transform] duration-200 cursor-pointer opacity-0 whitespace-nowrap ${
          hidden() ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        DONASI SEKARANG
      </button>
    </div>
  )
}
