import { createFileRoute } from '@tanstack/solid-router'
import { CustomCursor, DonateCreatePage } from '~/features/landing'

export const Route = createFileRoute('/donate')({
  component: DonateRoute,
})

function DonateRoute() {
  return (
    <>
      <CustomCursor />
      <DonateCreatePage />
    </>
  )
}
