import { createFileRoute, Link } from '@tanstack/solid-router'

export const Route = createFileRoute('/preview/$slug')({
  component: PreviewPlaceholder,
})

function PreviewPlaceholder() {
  const params = Route.useParams()

  return (
    <main class="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-amber-50 text-stone-900">
      <span class="text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full bg-amber-200 text-amber-900">
        Mode Pratinjau Draf
      </span>
      <h1 class="mt-4 text-3xl md:text-4xl font-bold tracking-tight">
        Preview Kampanye: {params().slug}
      </h1>
      <p class="mt-2 max-w-lg text-sm text-stone-600">
        Halaman ini menampilkan versi draf CMS sebelum dipublikasikan ke Landing Page utama.
      </p>
      <Link
        to="/admin"
        class="mt-6 px-4 py-2 rounded-lg bg-stone-900 text-white text-sm font-medium hover:bg-stone-800 transition-colors"
      >
        Kembali ke Admin Panel
      </Link>
    </main>
  )
}
