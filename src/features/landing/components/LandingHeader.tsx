import { Link } from '@tanstack/solid-router'

export function LandingHeader(props: { onDonateClick?: () => void }) {
  return (
    <header class="fixed top-0 left-0 right-0 z-40 px-5 sm:px-8 lg:px-12 py-4 sm:py-5 flex items-center justify-between pointer-events-none">
      <Link
        to="/"
        class="pointer-events-auto group flex items-center gap-2.5 text-white mix-blend-difference"
      >
        <span class="text-xl sm:text-2xl font-black tracking-tighter leading-none">
          SALINGBANTU
        </span>
        <span class="hidden sm:flex flex-col text-[9px] font-semibold leading-[1.05] uppercase tracking-[0.08em] opacity-85">
          <span>Platform</span>
          <span>Donasi</span>
          <span>Terbuka</span>
        </span>
      </Link>

      <nav class="pointer-events-auto flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => props.onDonateClick?.()}
          class="px-4 sm:px-5 py-2 rounded-full bg-[var(--campaign-accent)] text-white text-xs sm:text-sm font-semibold uppercase tracking-wide hover:brightness-110 transition-[filter,transform] duration-200 cursor-pointer"
        >
          Donasi
        </button>
        <Link
          to="/admin"
          class="px-4 sm:px-5 py-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium hover:bg-white/25 transition-colors duration-200"
        >
          Admin CMS
        </Link>
      </nav>
    </header>
  )
}
