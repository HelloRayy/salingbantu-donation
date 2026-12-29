import { createFileRoute, useNavigate } from '@tanstack/solid-router'
import { createSignal } from 'solid-js'
import {
  BeatficCampaignShowcase,
  CustomCursor,
  FloatingDonateCta,
  HeroSection,
  IntroSnapGallery,
  LandingHeader,
  MonumentalFooter,
  Preloader,
  WhyCashSection,
  KabarLapanganSection,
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
      <CustomCursor />
      <Preloader onComplete={() => setPreloaderDone(true)} />
      <LandingHeader ready={preloaderDone()} onDonateClick={goToDonate} />
      <FloatingDonateCta ready={preloaderDone()} onClick={goToDonate} />

      <HeroSection ready={preloaderDone()} />
      <IntroSnapGallery />
      <BeatficCampaignShowcase onDonateClick={goToDonate} />
      <WhyCashSection />
      <KabarLapanganSection />
      <MonumentalFooter onDonateClick={goToDonate} />
    </div>
  )
}
