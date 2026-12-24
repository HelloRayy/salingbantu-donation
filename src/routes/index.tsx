import { createFileRoute } from '@tanstack/solid-router'
import { createSignal } from 'solid-js'
import {
  CampaignTransparencySection,
  CustomCursor,
  DonationFlowModal,
  FloatingDonateCta,
  HeroSection,
  IntroSnapGallery,
  LandingHeader,
  MonumentalFooter,
  OpenCampaignsSection,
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
  const [activeCampaignTitle, setActiveCampaignTitle] = createSignal(
    'Kampanye Utama SalingBantu',
  )
  const [extraCollected, setExtraCollected] = createSignal(0)
  const [extraDonors, setExtraDonors] = createSignal(0)

  const openDonationModal = (title = 'Kampanye Utama SalingBantu') => {
    setActiveCampaignTitle(title)
    setDonateOpen(true)
  }

  return (
    <div class="min-h-screen bg-[var(--sb-bg)] text-[var(--sb-ink)]">
      <CustomCursor />
      <Preloader onComplete={() => setPreloaderDone(true)} />
      <LandingHeader
        ready={preloaderDone()}
        onDonateClick={() => openDonationModal()}
      />
      <FloatingDonateCta
        ready={preloaderDone()}
        onClick={() => openDonationModal()}
      />

      <HeroSection ready={preloaderDone()} />
      <IntroSnapGallery />
      <CampaignTransparencySection
        extraCollected={extraCollected()}
        extraDonors={extraDonors()}
      />
      <OpenCampaignsSection
        onSelectCampaign={(slug) =>
          openDonationModal(slug.replace(/-/g, ' ').toUpperCase())
        }
      />
      <MonumentalFooter onDonateClick={() => openDonationModal()} />

      <DonationFlowModal
        open={donateOpen()}
        campaignTitle={activeCampaignTitle()}
        onClose={() => setDonateOpen(false)}
        onSuccess={({ amount }) => {
          setExtraCollected((prev) => prev + amount)
          setExtraDonors((prev) => prev + 1)
        }}
      />
    </div>
  )
}
