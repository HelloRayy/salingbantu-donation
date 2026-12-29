import { For, Show, createEffect, createSignal } from 'solid-js'
import {
  Archive,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImagePlus,
  Plus,
  Rocket,
  Save,
  Trash2,
  Upload,
} from 'lucide-solid'
import type { Campaign, CampaignDraftPayload } from '~/types/database'
import {
  createCampaign,
  deleteCampaign,
  publishCampaignDraft,
  saveCampaignDraft,
  setFeaturedCampaign,
  updateCampaignStatus,
} from '../services/localCmsStore'
import { deleteLocalMedia, saveImageToLocalMedia } from '../services/localMediaStore'
import { MediaImage } from './MediaImage'

export interface CampaignCmsViewProps {
  campaigns: Campaign[]
  onDataChanged: () => void
}

const THEME_PRESETS = [
  { label: 'Banjir (Biru)', color: '#2563eb' },
  { label: 'Kebakaran (Oranye)', color: '#ea580c' },
  { label: 'Darurat (Merah)', color: '#dc2626' },
  { label: 'Pemulihan (Hijau)', color: '#059669' },
  { label: 'SalingBantu (Ungu)', color: '#a133ff' },
]

function extractEditable(c: Campaign): CampaignDraftPayload {
  const src = c.draft_payload ?? c
  return {
    title: src.title,
    subtitle: src.subtitle,
    story: src.story,
    gallery_headline: src.gallery_headline ?? 'bersama kita pulihkan harapan',
    accent_color: src.accent_color,
    target_amount: src.target_amount,
    hero_image_url: src.hero_image_url,
    gallery_urls: [...(src.gallery_urls ?? [])],
  }
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function CampaignCmsView(props: CampaignCmsViewProps) {
  const [selectedId, setSelectedId] = createSignal<string>(props.campaigns[0]?.id ?? '')
  const [title, setTitle] = createSignal('')
  const [subtitle, setSubtitle] = createSignal('')
  const [story, setStory] = createSignal('')
  const [galleryHeadline, setGalleryHeadline] = createSignal('')
  const [accentColor, setAccentColor] = createSignal('#2563eb')
  const [targetAmount, setTargetAmount] = createSignal(100000000)
  const [heroImageUrl, setHeroImageUrl] = createSignal<string | null>(null)
  const [galleryUrls, setGalleryUrls] = createSignal<string[]>([])

  const [uploading, setUploading] = createSignal(false)
  const [toast, setToast] = createSignal<string | null>(null)
  const [errorMsg, setErrorMsg] = createSignal<string | null>(null)

  const selectedCampaign = () =>
    props.campaigns.find((c) => c.id === selectedId()) ?? props.campaigns[0] ?? null

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => {
      if (toast() === msg) setToast(null)
    }, 3200)
  }

  createEffect(() => {
    const c = selectedCampaign()
    if (!c) return
    if (selectedId() !== c.id) {
      setSelectedId(c.id)
    }
    const editable = extractEditable(c)
    setTitle(editable.title)
    setSubtitle(editable.subtitle)
    setStory(editable.story)
    setGalleryHeadline(editable.gallery_headline ?? 'bersama kita pulihkan harapan')
    setAccentColor(editable.accent_color)
    setTargetAmount(editable.target_amount)
    setHeroImageUrl(editable.hero_image_url)
    setGalleryUrls(editable.gallery_urls)
    setErrorMsg(null)
  })

  const buildPayload = (): CampaignDraftPayload => ({
    title: title().trim() || 'KAMPANYE BARU',
    subtitle: subtitle().trim() || 'TANGGAP DARURAT BENCANA',
    story: story().trim(),
    gallery_headline: galleryHeadline().trim() || 'bersama kita pulihkan harapan',
    accent_color: accentColor(),
    target_amount: Math.max(0, Number(targetAmount()) || 0),
    hero_image_url: heroImageUrl(),
    gallery_urls: galleryUrls(),
  })

  const handleCreateCampaign = () => {
    const created = createCampaign({
      title: 'DARURAT + BANTU',
      subtitle: 'KAMPANYE BENCANA BARU',
      story:
        'Tuliskan cerita singkat kondisi di lapangan dan bagaimana donasi uang akan membantu warga terdampak.',
      gallery_headline: 'uluran tanganmu sangat berarti',
      accent_color: '#ea580c',
      target_amount: 100000000,
      hero_image_url: '/assets/powa/hero.jpeg',
      gallery_urls: [
        '/assets/powa/gallery-1.jpg',
        '/assets/powa/gallery-2.jpg',
        '/assets/powa/gallery-3.jpg',
      ],
    })
    props.onDataChanged()
    setSelectedId(created.id)
    showToast('Kampanye baru dibuat sebagai Draf.')
  }

  const handleHeroUpload = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    setUploading(true)
    setErrorMsg(null)
    try {
      const ref = await saveImageToLocalMedia(file)
      setHeroImageUrl(ref)
      showToast('Foto Hero diunggah. Klik Simpan Draf atau Publikasikan.')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memproses foto Hero.')
    } finally {
      setUploading(false)
      input.value = ''
    }
  }

  const handleGalleryUpload = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement
    const files = Array.from(input.files ?? [])
    if (files.length === 0) return

    const remaining = Math.max(0, 7 - galleryUrls().length)
    if (remaining === 0) {
      setErrorMsg('Maksimal 7 foto galeri. Hapus salah satu foto dulu untuk menambah baru.')
      input.value = ''
      return
    }

    setUploading(true)
    setErrorMsg(null)
    try {
      const toUpload = files.slice(0, remaining)
      const refs = await Promise.all(toUpload.map((f) => saveImageToLocalMedia(f)))
      setGalleryUrls((prev) => [...prev, ...refs])
      showToast(`${refs.length} foto galeri ditambahkan.`)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memproses foto galeri.')
    } finally {
      setUploading(false)
      input.value = ''
    }
  }

  const moveGalleryItem = (index: number, direction: -1 | 1) => {
    const list = [...galleryUrls()]
    const target = index + direction
    if (target < 0 || target >= list.length) return
    const temp = list[index]
    list[index] = list[target]
    list[target] = temp
    setGalleryUrls(list)
  }

  const removeGalleryItem = (index: number) => {
    const list = [...galleryUrls()]
    const [removed] = list.splice(index, 1)
    setGalleryUrls(list)
    void deleteLocalMedia(removed)
  }

  const handleSaveDraft = () => {
    const c = selectedCampaign()
    if (!c) return
    saveCampaignDraft(c.id, buildPayload())
    props.onDataChanged()
    showToast('Draf tersimpan. Landing Page publik belum berubah.')
  }

  const handleOpenPreview = () => {
    const c = selectedCampaign()
    if (!c) return
    saveCampaignDraft(c.id, buildPayload())
    props.onDataChanged()
    window.open(`/preview/${c.slug}`, '_blank', 'noopener,noreferrer')
  }

  const handlePublish = () => {
    const c = selectedCampaign()
    if (!c) return
    publishCampaignDraft(c.id, buildPayload())
    props.onDataChanged()
    showToast('Kampanye berhasil dipublikasikan ke Landing Page!')
  }

  const handleSetFeatured = (campaignId: string) => {
    const c = props.campaigns.find((item) => item.id === campaignId)
    if (c && c.status === 'draft') {
      publishCampaignDraft(c.id)
    }
    setFeaturedCampaign(campaignId)
    props.onDataChanged()
    showToast('Kampanye Utama Landing Page berhasil diganti!')
  }

  const handleArchiveToggle = (c: Campaign) => {
    const nextStatus = c.status === 'archived' ? 'published' : 'archived'
    updateCampaignStatus(c.id, nextStatus)
    props.onDataChanged()
    showToast(nextStatus === 'archived' ? 'Kampanye diarsipkan.' : 'Kampanye diaktifkan kembali.')
  }

  const handleDelete = (c: Campaign) => {
    if (props.campaigns.length <= 1) {
      setErrorMsg('Minimal harus ada 1 kampanye tersisa.')
      return
    }
    deleteCampaign(c.id)
    props.onDataChanged()
    showToast('Kampanye dihapus.')
  }

  return (
    <div class="space-y-4">
      {/* Section Header */}
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-[18px] font-semibold tracking-[-0.02em] text-[#0a0a0a]">
            Kampanye &amp; CMS Landing Page
          </h2>
          <p class="text-[12px] text-[#6e7271]">
            Ganti foto Hero, Galeri 3D, teks, dan warna tema bencana. Preloader &amp; Mosaic otomatis sinkron.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCreateCampaign}
          class="inline-flex items-center gap-2 rounded-full bg-[#0a0a0a] hover:bg-[#262626] active:scale-[0.97] text-white text-[12px] font-medium px-4 py-2.5 transition-all duration-150 cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          Buat Kampanye
        </button>
      </div>

      {/* Feedback Banner */}
      <Show when={toast()}>
        <div class="rounded-2xl bg-[#e9f6ef] border border-[#1fec81]/30 text-[#17552d] px-4 py-2.5 text-[13px] font-medium flex items-center gap-2">
          <CheckCircle2 class="w-4 h-4 text-[#17552d] shrink-0" />
          <span>{toast()}</span>
        </div>
      </Show>
      <Show when={errorMsg()}>
        <div class="rounded-2xl bg-[#fdeaec] border border-[#b94c57]/20 text-[#b94c57] px-4 py-2.5 text-[13px] font-medium">
          {errorMsg()}
        </div>
      </Show>

      <div class="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Taste CMS Campaign Cards */}
        <div class="xl:col-span-4 space-y-3">
          <For each={props.campaigns}>
            {(item) => {
              const isSelected = () => selectedCampaign()?.id === item.id
              const color = () => item.draft_payload?.accent_color ?? item.accent_color
              return (
                <div
                  onClick={() => setSelectedId(item.id)}
                  class={`sb-taste-card p-4 transition-all duration-150 cursor-pointer ${
                    isSelected() ? 'ring-2 ring-[#0a0a0a]' : 'hover:border-black/15'
                  }`}
                >
                  {/* Top Badges + Toggle Switch */}
                  <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span
                        class={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          item.status === 'published'
                            ? 'bg-[#e9f6ef] text-[#17552d]'
                            : item.status === 'archived'
                              ? 'bg-[#f4f5f5] text-[#6e7271]'
                              : 'bg-[#fdf3e7] text-[#9a5b13]'
                        }`}
                      >
                        <span
                          class="w-[7px] h-[7px] rounded-full"
                          style={{
                            background:
                              item.status === 'published'
                                ? '#1fec81'
                                : item.status === 'archived'
                                  ? '#9ca3af'
                                  : '#d97706',
                          }}
                        />
                        {item.status === 'published'
                          ? 'Terbit'
                          : item.status === 'archived'
                            ? 'Arsip'
                            : 'Draf'}
                      </span>

                      <span class="rounded-full bg-[#f4f5f5] px-2.5 py-1 text-[10px] font-medium text-[#6e7271] truncate max-w-[130px]">
                        /preview/{item.slug}
                      </span>
                    </div>

                    {/* Taste 42x24 Pill Toggle Switch for Kampanye Utama */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.is_featured}
                      title="Jadikan Kampanye Utama Landing Page"
                      onClick={(e) => {
                        e.stopPropagation()
                        if (!item.is_featured) handleSetFeatured(item.id)
                      }}
                      class={`relative w-[42px] h-[24px] rounded-full transition-colors duration-150 shrink-0 cursor-pointer ${
                        item.is_featured ? 'bg-[#0a0a0a]' : 'bg-[#e5e5e5]'
                      }`}
                    >
                      <span
                        class={`absolute top-[3px] left-[3px] w-[18px] h-[18px] rounded-full bg-white transition-transform duration-150 ${
                          item.is_featured ? 'translate-x-[18px]' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Thumbnail + Title */}
                  <div class="mt-3 flex items-center gap-3">
                    <div class="w-12 h-12 rounded-2xl overflow-hidden bg-[#f4f5f5] border border-black/[0.06] shrink-0">
                      <MediaImage
                        src={item.draft_payload?.hero_image_url ?? item.hero_image_url}
                        alt={item.title}
                        class="w-full h-full object-cover"
                      />
                    </div>
                    <div class="min-w-0">
                      <h3 class="text-[15px] font-semibold tracking-[-0.02em] text-[#0a0a0a] truncate">
                        {item.draft_payload?.title ?? item.title}
                      </h3>
                      <p class="text-[12px] text-[#6e7271] truncate">
                        {item.draft_payload?.subtitle ?? item.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Progress Pill Bar */}
                  <div class="mt-3">
                    <div class="flex items-center justify-between text-[11px] text-[#6e7271] tabular-nums mb-1.5">
                      <span>{item.is_featured ? 'Aktif di Beranda' : 'Target Dana'}</span>
                      <span class="font-semibold text-[#0a0a0a]">
                        {formatRupiah(item.draft_payload?.target_amount ?? item.target_amount)}
                      </span>
                    </div>
                    <div class="w-full h-[8px] rounded-full bg-[#f4f5f5] overflow-hidden">
                      <div
                        class="h-full rounded-full bg-[#0a0a0a]"
                        style={{ width: item.is_featured ? '74%' : '48%' }}
                      />
                    </div>
                  </div>

                  {/* Footer */}
                  <div class="mt-3.5 pt-3 border-t border-black/[0.06] flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                      <span
                        class="w-[14px] h-[14px] rounded-full shrink-0 border border-black/10"
                        style={{ background: color() }}
                      />
                      <span class="text-[11px] text-[#6e7271] truncate">
                        {item.draft_payload ? 'Perubahan draf' : 'Sinkron publik'}
                      </span>
                    </div>

                    <div class="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleArchiveToggle(item)
                        }}
                        class="w-7 h-7 rounded-full hover:bg-[#f4f5f5] flex items-center justify-center text-[#6e7271] hover:text-[#0a0a0a] cursor-pointer"
                        title={item.status === 'archived' ? 'Aktifkan' : 'Arsipkan'}
                      >
                        <Archive class="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDelete(item)
                        }}
                        class="w-7 h-7 rounded-full hover:bg-[#fdeaec] flex items-center justify-center text-[#6e7271] hover:text-[#b94c57] cursor-pointer"
                        title="Hapus kampanye"
                      >
                        <Trash2 class="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            }}
          </For>
        </div>

        {/* Right: Structured CMS Editor */}
        <Show when={selectedCampaign()}>
          {(active) => (
            <div class="xl:col-span-8 space-y-4">
              {/* Sticky Action Pill Bar */}
              <div class="sb-taste-card p-4 flex flex-wrap items-center justify-between gap-3 sticky top-3 z-20">
                <div class="min-w-0">
                  <p class="text-[11px] font-medium text-[#6e7271]">Menyunting Kampanye</p>
                  <p class="text-[14px] font-semibold text-[#0a0a0a] truncate">
                    /{active().slug}
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    class="inline-flex items-center gap-1.5 rounded-full bg-white border border-black/[0.08] hover:bg-[#eceeed] active:scale-[0.97] text-[#0a0a0a] text-[12px] font-medium px-4 py-2 transition-all duration-150 cursor-pointer"
                  >
                    <Save class="w-3.5 h-3.5" />
                    Simpan Draf
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenPreview}
                    class="inline-flex items-center gap-1.5 rounded-full bg-[#f4f5f5] hover:bg-[#e8eae9] active:scale-[0.97] text-[#0a0a0a] text-[12px] font-medium px-4 py-2 transition-all duration-150 cursor-pointer"
                  >
                    <Eye class="w-3.5 h-3.5" />
                    Pratinjau
                  </button>
                  <button
                    type="button"
                    onClick={handlePublish}
                    class="inline-flex items-center gap-1.5 rounded-full bg-[#1fec81] hover:bg-[#19d974] active:scale-[0.97] text-[#0a0a0a] text-[12px] font-semibold px-4 py-2 transition-all duration-150 cursor-pointer"
                  >
                    <Rocket class="w-3.5 h-3.5" />
                    Publikasikan
                  </button>
                </div>
              </div>

              {/* 1. Foto Utama Hero */}
              <div class="sb-taste-card p-5 space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 class="text-[15px] font-semibold tracking-[-0.02em] text-[#0a0a0a]">
                      1. Foto Utama Hero (Latar Depan &amp; Preloader)
                    </h3>
                    <p class="text-[12px] text-[#6e7271]">
                      Foto ini otomatis tampil di Hero, frame awal Preloader, dan tile tengah Mosaic 3x3.
                    </p>
                  </div>
                  <label class="inline-flex items-center gap-1.5 rounded-full bg-[#0a0a0a] hover:bg-[#262626] active:scale-[0.97] text-white text-[12px] font-medium px-4 py-2 cursor-pointer shrink-0 transition-all">
                    <Upload class="w-3.5 h-3.5" />
                    <span>{uploading() ? 'Memproses...' : 'Ganti Foto Hero'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleHeroUpload}
                      class="hidden"
                      disabled={uploading()}
                    />
                  </label>
                </div>

                <div class="relative aspect-[16/9] w-full rounded-[16px] overflow-hidden bg-[#0a0a0a] border border-black/[0.06]">
                  <MediaImage
                    src={heroImageUrl()}
                    alt="Preview Hero"
                    class="w-full h-full object-cover"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col items-center justify-end p-5 text-center text-white">
                    <p class="text-xl sm:text-2xl font-extrabold italic uppercase leading-none">
                      {title() || 'JUDUL HERO'}
                    </p>
                    <p class="text-xs sm:text-sm font-bold italic uppercase mt-1 text-white/90">
                      {subtitle() || 'SUBJUDUL KAMPANYE'}
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. Galeri 3D & Mosaic */}
              <div class="sb-taste-card p-5 space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 class="text-[15px] font-semibold tracking-[-0.02em] text-[#0a0a0a]">
                      2. Foto Galeri 3D Flip &amp; Mosaic ({galleryUrls().length}/7)
                    </h3>
                    <p class="text-[12px] text-[#6e7271]">
                      Unggah 3–7 foto dokumentasi donasi. Geser kiri/kanan untuk mengatur urutan.
                    </p>
                  </div>
                  <label class="inline-flex items-center gap-1.5 rounded-full bg-[#f4f5f5] hover:bg-[#e8eae9] active:scale-[0.97] text-[#0a0a0a] text-[12px] font-medium px-4 py-2 cursor-pointer shrink-0 transition-all">
                    <ImagePlus class="w-3.5 h-3.5" />
                    <span>Tambah Foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleGalleryUpload}
                      class="hidden"
                      disabled={uploading() || galleryUrls().length >= 7}
                    />
                  </label>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  <For each={galleryUrls()}>
                    {(url, idx) => (
                      <div class="relative aspect-[3/4] rounded-[16px] overflow-hidden bg-[#f4f5f5] border border-black/[0.06]">
                        <MediaImage
                          src={url}
                          alt={`Galeri ${idx() + 1}`}
                          class="w-full h-full object-cover"
                        />
                        <div class="absolute top-2 left-2 rounded-full bg-black/70 text-white px-2 py-0.5 text-[10px] font-semibold tabular-nums">
                          #{idx() + 1}
                        </div>
                        <div class="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-between gap-1">
                          <div class="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveGalleryItem(idx(), -1)}
                              disabled={idx() === 0}
                              class="w-6 h-6 rounded-full bg-white/25 hover:bg-white/45 text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                            >
                              <ChevronLeft class="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveGalleryItem(idx(), 1)}
                              disabled={idx() === galleryUrls().length - 1}
                              class="w-6 h-6 rounded-full bg-white/25 hover:bg-white/45 text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                            >
                              <ChevronRight class="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeGalleryItem(idx())}
                            class="w-6 h-6 rounded-full bg-[#b94c57] hover:bg-red-600 text-white flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 class="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </div>

              {/* 3. Teks & Target Dana */}
              <div class="sb-taste-card p-5 space-y-4">
                <h3 class="text-[15px] font-semibold tracking-[-0.02em] text-[#0a0a0a]">
                  3. Konten Teks &amp; Target Dana
                </h3>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label class="flex justify-between text-[12px] font-medium text-[#6e7271] mb-1.5">
                      <span>Judul Besar Hero</span>
                      <span class="tabular-nums">{title().length}/36</span>
                    </label>
                    <input
                      type="text"
                      maxLength={36}
                      value={title()}
                      onInput={(e) => setTitle(e.currentTarget.value)}
                      class="w-full rounded-2xl border border-black/[0.08] bg-[#f4f5f5] px-3.5 py-2.5 text-[13px] text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label class="flex justify-between text-[12px] font-medium text-[#6e7271] mb-1.5">
                      <span>Subjudul Hero</span>
                      <span class="tabular-nums">{subtitle().length}/60</span>
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={subtitle()}
                      onInput={(e) => setSubtitle(e.currentTarget.value)}
                      class="w-full rounded-2xl border border-black/[0.08] bg-[#f4f5f5] px-3.5 py-2.5 text-[13px] text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label class="block text-[12px] font-medium text-[#6e7271] mb-1.5">
                    Cerita Kampanye
                  </label>
                  <textarea
                    rows={3}
                    value={story()}
                    onInput={(e) => setStory(e.currentTarget.value)}
                    class="w-full rounded-2xl border border-black/[0.08] bg-[#f4f5f5] px-3.5 py-2.5 text-[13px] text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white transition-colors"
                  />
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label class="block text-[12px] font-medium text-[#6e7271] mb-1.5">
                      Headline Seksi Galeri 3D
                    </label>
                    <input
                      type="text"
                      value={galleryHeadline()}
                      onInput={(e) => setGalleryHeadline(e.currentTarget.value)}
                      class="w-full rounded-2xl border border-black/[0.08] bg-[#f4f5f5] px-3.5 py-2.5 text-[13px] text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label class="block text-[12px] font-medium text-[#6e7271] mb-1.5">
                      Target Dana (IDR)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={500000}
                      value={targetAmount()}
                      onInput={(e) => setTargetAmount(Number(e.currentTarget.value))}
                      class="w-full rounded-2xl border border-black/[0.08] bg-[#f4f5f5] px-3.5 py-2.5 text-[13px] tabular-nums text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Warna Aksen Tema */}
              <div class="sb-taste-card p-5 space-y-3">
                <h3 class="text-[15px] font-semibold tracking-[-0.02em] text-[#0a0a0a]">
                  4. Warna Aksen Tema Bencana
                </h3>
                <div class="flex flex-wrap items-center gap-2">
                  <For each={THEME_PRESETS}>
                    {(preset) => (
                      <button
                        type="button"
                        onClick={() => setAccentColor(preset.color)}
                        class={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-medium transition-all duration-150 cursor-pointer ${
                          accentColor().toLowerCase() === preset.color.toLowerCase()
                            ? 'bg-[#0a0a0a] text-white'
                            : 'bg-[#f4f5f5] text-[#0a0a0a] hover:bg-[#e8eae9]'
                        }`}
                      >
                        <span
                          class="w-3 h-3 rounded-full border border-black/10"
                          style={{ background: preset.color }}
                        />
                        {preset.label}
                      </button>
                    )}
                  </For>

                  <label class="inline-flex items-center gap-2 rounded-full border border-black/[0.08] bg-white px-3.5 py-2 text-[12px] font-medium text-[#0a0a0a] cursor-pointer">
                    <input
                      type="color"
                      value={accentColor()}
                      onInput={(e) => setAccentColor(e.currentTarget.value)}
                      class="w-4 h-4 rounded-full border-0 bg-transparent cursor-pointer"
                    />
                    <span class="tabular-nums">{accentColor()}</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </Show>
      </div>
    </div>
  )
}
