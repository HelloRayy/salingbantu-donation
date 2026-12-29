import { Link } from '@tanstack/solid-router'

export function MonumentalFooter(props: {
  onDonateClick?: () => void
  accentColor?: string
  previewSlug?: string
}) {
  const accent = () => props.accentColor || '#d7aaff'
  const slug = () => props.previewSlug || 'kampanye-utama'
  return (
    <footer class="relative z-20 w-full bg-[#141414] text-white px-5 sm:px-8 lg:px-12 pt-20 sm:pt-28 pb-28 sm:pb-32">
      <div
        aria-hidden="true"
        class="sb-stone-grain absolute inset-0 pointer-events-none select-none opacity-40 mix-blend-overlay"
      />

      <div class="relative z-10 max-w-[1440px] mx-auto">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-14 border-b border-white/15">
          <div class="lg:col-span-7">
            <h2 class="font-extrabold italic uppercase text-[max(2.75rem,40px)] sm:text-[min(7vw,6.2rem)] leading-[0.82] tracking-[-0.03em] text-white">
              BERSAMA KITA<br />PULIHKAN.
            </h2>
          </div>

          <div class="lg:col-span-5 lg:text-right">
            <p
              class="font-extrabold italic lowercase text-[max(2rem,28px)] sm:text-[min(4.2vw,3.5rem)] leading-[0.86] tracking-[-0.02em]"
              style={{ color: accent() }}
            >
              bantu sesama,<br />kawal dananya.
            </p>
          </div>
        </div>

        <div class="pt-8 flex flex-wrap items-center justify-between gap-4 text-xs uppercase tracking-[0.1em] text-white/65">
          <span>SalingBantu · Platform Transparansi Donasi</span>
          <div class="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => props.onDonateClick?.()}
              class="text-white hover:text-[#d7aaff] underline underline-offset-4 cursor-pointer transition-colors"
            >
              Mulai Donasi
            </button>
            <Link
              to="/preview/$slug"
              params={{ slug: slug() }}
              class="hover:text-white underline underline-offset-4 transition-colors"
            >
              Preview CMS
            </Link>
            <Link
              to="/admin"
              class="hover:text-white underline underline-offset-4 transition-colors"
            >
              Admin Panel
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
