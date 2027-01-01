import { createFileRoute } from '@tanstack/solid-router'
import { DonateCreatePage } from '~/features/landing'

export const Route = createFileRoute('/donate')({
  component: DonateRoute,
})

function DonateRoute() {
  return (
    <>
      <DonateCreatePage />
    </>
  )
}
