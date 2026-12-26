import { Link } from '@tanstack/solid-router'
import { createEffect } from 'solid-js'
import gsap from 'gsap'

export interface LandingHeaderProps {
  ready?: boolean
  onDonateClick?: () => void
}

export function LandingHeader(props: LandingHeaderProps) {
  let headerRef: HTMLElement | undefined
  let hasAnimated = false

  createEffect(() => {
    if (!props.ready || hasAnimated || !headerRef) return
    hasAnimated = true

    const items = headerRef.querySelectorAll('[data-header-reveal]')
    gsap.fromTo(
      items,
      { y: -14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        delay: 0.1,
      },
    )
  })

  return (
    <header
      ref={headerRef}
      class="fixed top-0 left-0 right-0 z-40 px-6 sm:px-10 py-6 flex items-center justify-between pointer-events-none mix-blend-difference"
    >
      <Link
        to="/"
        aria-label="home page"
        data-header-reveal
        class="pointer-events-auto inline-flex items-center opacity-0 will-change-transform"
      >
        <img
          src="/assets/powa/logo.svg"
          alt="People Opposing Women Abuse"
          class="h-[34px] sm:h-[42px] w-auto brightness-0 invert"
        />
      </Link>

      <nav class="pointer-events-auto flex items-center gap-6 sm:gap-8">
        <a
          href="https://www.powa.co.za/contact/"
          target="_blank"
          rel="noreferrer"
          data-header-reveal
          class="text-white text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.06em] underline underline-offset-4 decoration-1 hover:opacity-75 transition-opacity opacity-0 will-change-transform"
        >
          GET IN TOUCH
        </a>
        <button
          type="button"
          onClick={() => props.onDonateClick?.()}
          data-header-reveal
          class="text-white text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.06em] underline underline-offset-4 decoration-1 hover:opacity-75 transition-opacity cursor-pointer opacity-0 will-change-transform"
        >
          DONATE HERE
        </button>
      </nav>
    </header>
  )
}
