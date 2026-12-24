import { Link } from '@tanstack/solid-router'

export function LandingHeader(props: { onDonateClick?: () => void }) {
  return (
    <header class="fixed top-0 left-0 right-0 z-40 px-6 sm:px-10 py-6 flex items-center justify-between pointer-events-none">
      <Link
        to="/"
        aria-label="home page"
        class="pointer-events-auto inline-flex items-center"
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
          class="text-white text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.06em] underline underline-offset-4 decoration-1 hover:opacity-75 transition-opacity"
        >
          GET IN TOUCH
        </a>
        <button
          type="button"
          onClick={() => props.onDonateClick?.()}
          class="text-white text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.06em] underline underline-offset-4 decoration-1 hover:opacity-75 transition-opacity cursor-pointer"
        >
          DONATE HERE
        </button>
      </nav>
    </header>
  )
}
