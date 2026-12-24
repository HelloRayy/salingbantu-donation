import { createFileRoute, Link } from '@tanstack/solid-router'

export const Route = createFileRoute('/')({
  component: LandingPlaceholder,
})

function LandingPlaceholder() {
  return (
    <main class="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-stone-50 text-stone-900">
      <h1 class="text-5xl md:text-7xl font-black tracking-tight">SalingBantu</h1>
      <p class="mt-4 max-w-xl text-stone-600 text-base md:text-lg">
        Kerangka TanStack Start + SolidJS + Tailwind CSS v4 + Supabase siap dikembangkan.
      </p>
      <div class="mt-8 flex flex-wrap gap-3 justify-center">
        <Link
          to="/admin"
          class="px-5 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium hover:bg-stone-800 transition-colors"
        >
          Buka Admin Panel
        </Link>
        <Link
          to="/preview/$slug"
          params={{ slug: 'kampanye-utama' }}
          class="px-5 py-2.5 rounded-full border border-stone-300 text-stone-800 text-sm font-medium hover:bg-stone-100 transition-colors"
        >
          Cek Route Preview
        </Link>
      </div>
    </main>
  )
}
