import { createFileRoute } from '@tanstack/solid-router'
import { createSignal } from 'solid-js'
import {
  CustomCursor,
  HeroSection,
  IntroSnapGallery,
  LandingHeader,
  Preloader,
  useSmoothScroll,
} from '~/features/landing'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  useSmoothScroll()
  const [preloaderDone, setPreloaderDone] = createSignal(false)

  const handleDonateClick = () => {
    const nextSection = document.getElementById('kampanye-berikutnya')
    nextSection?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div class="min-h-screen bg-[var(--sb-bg)] text-[var(--sb-ink)]">
      <CustomCursor />
      <Preloader onComplete={() => setPreloaderDone(true)} />
      <LandingHeader ready={preloaderDone()} onDonateClick={handleDonateClick} />

      <HeroSection
        ready={preloaderDone()}
        onCtaClick={handleDonateClick}
      />

      <IntroSnapGallery />
    </div>
  )
}
