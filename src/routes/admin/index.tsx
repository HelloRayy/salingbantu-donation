import { createFileRoute, Link } from '@tanstack/solid-router'

export const Route = createFileRoute('/admin/')({
  component: AdminPlaceholder,
})

function AdminPlaceholder() {
  return (
    <main class="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-stone-100 text-stone-900">
      <h1 class="text-3xl font-bold tracking-tight">Admin Panel &amp; CMS SalingBantu</h1>
      <p class="mt-2 max-w-lg text-sm text-stone-600">
        Area kerja Rekan Admin (src/routes/admin/ &amp; src/components/admin/).
        Berisi Login Demo dan 5 menu sidebar sesuai PRD.
      </p>
      <Link
        to="/"
        class="mt-6 px-4 py-2 rounded-lg border border-stone-300 bg-white text-stone-800 text-sm font-medium hover:bg-stone-50 transition-colors"
      >
        Kembali ke Landing Page
      </Link>
    </main>
  )
}
