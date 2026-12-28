import { createFileRoute, Link, useNavigate } from '@tanstack/solid-router'
import { Show, createSignal, onCleanup, onMount } from 'solid-js'
import { ArrowLeft, CheckCircle2, Eye, Rocket } from 'lucide-solid'
import {
  BeatficCampaignShowcase,
  CustomCursor,
  FloatingDonateCta,
  HeroSection,
  IntroSnapGallery,
  LandingHeader,
  MonumentalFooter,
  useSmoothScroll,
} from '~/features/landing'
import {
  getCampaignBySlug,
  publishCampaignDraft,
  setFeaturedCampaign,
  subscribeCmsUpdates,
} from '~/features/admin/services/localCmsStore'
import {
  resolveCampaignVisuals,
  type ResolvedCampaignVisuals,
} from '~/features/landing/services/resolveCampaignVisuals'
import type { Campaign } from '~/types/database'

export const Route = createFileRoute('/preview/$slug')({
  component: CampaignPreviewPage,
})

function CampaignPreviewPage() {
  useSmoothScroll()
  const params = Route.useParams()
  const navigate = useNavigate()

  const [campaign, setCampaign] = createSignal<Campaign | null>(null)
  const [visuals, setVisuals] = createSignal<ResolvedCampaignVisuals | null>(null)
  const [publishedToast, setPublishedToast] = createSignal(false)

  const loadPreview = async () => {
    const found = getCampaignBySlug(params().slug)
    setCampaign(found)
    const resolved = await resolveCampaignVisuals(found, 'draft')
    setVisuals(resolved)
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--campaign-accent', resolved.accentColor)
    }
  }

  onMount(() => {
    void loadPreview()
    const unsubscribe = subscribeCmsUpdates(() => {
      void loadPreview()
    })
    onCleanup(unsubscribe)
  })

  const handlePublishNow = () => {
    const current = campaign()
    if (!current) return
    publishCampaignDraft(current.id)
    setFeaturedCampaign(current.id)
    setPublishedToast(true)
    void loadPreview()
    window.setTimeout(() => setPublishedToast(false), 3000)
  }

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
      {/* Floating Preview Control Bar */}
      <div class="fixed top-3 left-1/2 -translate-x-1/2 z-[70] w-[min(94vw,860px)] rounded-2xl border border-amber-300/60 bg-stone-950/92 text-white backdrop-blur-md shadow-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300 text-[11px] font-bold uppercase tracking-wider shrink-0">
            <Eye class="w-3.5 h-3.5" />
            Pratinjau Draf
          </span>
          <span class="text-xs sm:text-sm text-stone-200 truncate">
            {campaign()
              ? `${visuals()?.title ?? campaign()!.title} (${campaign()!.slug})`
              : `Slug "${params().slug}" tidak ditemukan — menampilkan default`}
          </span>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <Link
            to="/admin"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors"
          >
            <ArrowLeft class="w-3.5 h-3.5" />
            Kembali ke CMS
          </Link>
          <Show when={campaign()}>
            <button
              type="button"
              onClick={handlePublishNow}
              class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-xs font-bold text-stone-950 transition-all cursor-pointer"
            >
              <Show
                when={publishedToast()}
                fallback={
                  <>
                    <Rocket class="w-3.5 h-3.5" />
                    Publikasikan &amp; Jadikan Utama
                  </>
                }
              >
                <CheckCircle2 class="w-3.5 h-3.5" />
                Tayang di Landing Page!
              </Show>
            </button>
          </Show>
        </div>
      </div>

      <CustomCursor />
      <LandingHeader ready={true} onDonateClick={goToDonate} />
      <FloatingDonateCta ready={true} onClick={goToDonate} />

      <HeroSection
        ready={true}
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
