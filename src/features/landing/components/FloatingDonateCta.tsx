import { createEffect } from 'solid-js'
import gsap from 'gsap'

export interface FloatingDonateCtaProps {
  ready?: boolean
  onClick?: () => void
}

export function FloatingDonateCta(props: FloatingDonateCtaProps) {
  let ctaRef: HTMLButtonElement | undefined
  let hasAnimated = false

  createEffect(() => {
    if (!props.ready || hasAnimated || !ctaRef) return
    hasAnimated = true

    gsap.fromTo(
      ctaRef,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.6, delay: 0.35, ease: 'power2.out' },
    )
  })

  return (
    <div class="fixed bottom-[38px] left-0 right-0 z-40 flex justify-center pointer-events-none">
      <button
        ref={ctaRef}
        type="button"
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
        class="pointer-events-auto inline-flex items-center justify-center w-[216px] h-[46px] rounded-[56.25px] bg-[#a133ff] hover:bg-[#b35efd] hover:scale-[1.04] active:scale-[0.97] text-white text-[13.1333px] font-semibold uppercase leading-[1.1] tracking-[0.08em] transition-[background-color,transform] duration-200 cursor-pointer opacity-0 whitespace-nowrap"
      >
        DONATE AND CREATE
      </button>
    </div>
  )
}
