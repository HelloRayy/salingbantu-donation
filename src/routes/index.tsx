import { createFileRoute, useNavigate } from '@tanstack/solid-router'
import { createSignal } from 'solid-js'
import {
  BeatficCampaignShowcase,
  FloatingDonateCta,
  HeroSection,
  IntroSnapGallery,
  LandingHeader,
  MonumentalFooter,
  Preloader,
  BmacClonedSections,
  KabarLapanganCards,
  DonorWallSection,
  useSmoothScroll,
} from '~/features/landing'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  useSmoothScroll()
  const navigate = useNavigate()
  const [preloaderDone, setPreloaderDone] = createSignal(false)

  const goToDonate = () => {
    void navigate({ to: '/donate' })
  }

  return (
    <div class="min-h-screen bg-[var(--sb-bg)] text-[var(--sb-ink)]">
      <Preloader onComplete={() => setPreloaderDone(true)} />
      <LandingHeader ready={preloaderDone()} onDonateClick={goToDonate} />
      <FloatingDonateCta ready={preloaderDone()} onClick={goToDonate} />

      <HeroSection ready={preloaderDone()} />
      <IntroSnapGallery />
      <BeatficCampaignShowcase onDonateClick={goToDonate} />
      <BmacClonedSections />
      <KabarLapanganCards />
      <DonorWallSection onDonateClick={goToDonate} />
      <MonumentalFooter onDonateClick={goToDonate} />
    </div>
  )
}
