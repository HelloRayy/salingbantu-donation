import { createFileRoute } from '@tanstack/solid-router'
import { KabarDetailPage } from '~/features/landing'

export const Route = createFileRoute('/kabar/$slug')({
  component: KabarDetailRoute,
})

function KabarDetailRoute() {
  const params = Route.useParams()
  return <KabarDetailPage slug={params().slug} />
}
