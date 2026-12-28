import { createFileRoute, useNavigate } from '@tanstack/solid-router'
import { createSignal, onCleanup, onMount } from 'solid-js'
import {
  BeatficCampaignShowcase,
  CustomCursor,
  FloatingDonateCta,
  HeroSection,
  IntroSnapGallery,
  LandingHeader,
  MonumentalFooter,
  Preloader,
  useSmoothScroll,
} from '~/features/landing'
import {
  getFeaturedPublishedCampaign,
  subscribeCmsUpdates,
} from '~/features/admin/services/localCmsStore'
import {
  resolveCampaignVisuals,
  type ResolvedCampaignVisuals,
} from '~/features/landing/services/resolveCampaignVisuals'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  useSmoothScroll()
  const navigate = useNavigate()
  const [preloaderDone, setPreloaderDone] = createSignal(false)
  const [visuals, setVisuals] = createSignal<ResolvedCampaignVisuals | null>(null)

  const loadFeatured = async () => {
    const campaign = getFeaturedPublishedCampaign()
    const resolved = await resolveCampaignVisuals(campaign, 'live')
    setVisuals(resolved)
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--campaign-accent', resolved.accentColor)
    }
  }

  onMount(() => {
    void loadFeatured()
    const unsubscribe = subscribeCmsUpdates(() => {
      void loadFeatured()
    })
    onCleanup(unsubscribe)
  })

  const goToDonate = () => {
    void navigate({ to: '/donate' })
  }

  return (
    <div
      class="min-h-screen bg-[var(--sb-bg)] text-[var(--sb-ink)]"
      style={{
        '--campaign-accent': visuals()?.accentColor ?? '#a133ff',
      }}
    >
      <CustomCursor />
      <Preloader
        sources={visuals()?.preloaderImages}
        onComplete={() => setPreloaderDone(true)}
      />
      <LandingHeader ready={preloaderDone()} onDonateClick={goToDonate} />
      <FloatingDonateCta ready={preloaderDone()} onClick={goToDonate} />

      <HeroSection
        ready={preloaderDone()}
        heroImage={visuals()?.heroImage}
        title={visuals()?.title}
        subtitle={visuals()?.subtitle}
        story={visuals()?.story}
        accentColor={visuals()?.accentColor}
      />
      <IntroSnapGallery
        headline={visuals()?.galleryHeadline}
        images={visuals()?.galleryImages}
      />
      <BeatficCampaignShowcase
        onDonateClick={goToDonate}
        mosaicImages={visuals()?.mosaicImages}
        accentColor={visuals()?.accentColor}
      />
      <MonumentalFooter
        onDonateClick={goToDonate}
        accentColor={visuals()?.accentColor}
        previewSlug={visuals()?.slug}
      />
    </div>
  )
}
