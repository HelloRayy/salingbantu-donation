import { createFileRoute } from '@tanstack/solid-router'
import { createSignal } from 'solid-js'
import {
  CustomCursor,
  DonationFlowModal,
  FloatingDonateCta,
  HeroSection,
  IntroSnapGallery,
  LandingHeader,
  MonumentalFooter,
  Preloader,
  useSmoothScroll,
} from '~/features/landing'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  useSmoothScroll()
  const [preloaderDone, setPreloaderDone] = createSignal(false)
  const [donateOpen, setDonateOpen] = createSignal(false)

  return (
    <div class="min-h-screen bg-[var(--sb-bg)] text-[var(--sb-ink)]">
      <CustomCursor />
      <Preloader onComplete={() => setPreloaderDone(true)} />
      <LandingHeader
        ready={preloaderDone()}
        onDonateClick={() => setDonateOpen(true)}
      />
      <FloatingDonateCta
        ready={preloaderDone()}
        onClick={() => setDonateOpen(true)}
      />

      <HeroSection ready={preloaderDone()} />
      <IntroSnapGallery />
      <MonumentalFooter onDonateClick={() => setDonateOpen(true)} />

      <DonationFlowModal
        open={donateOpen()}
        campaignTitle="Kampanye Utama SalingBantu"
        onClose={() => setDonateOpen(false)}
      />
    </div>
  )
}
