import { Show, createEffect, createSignal } from 'solid-js'
import { CheckCircle2, RotateCcw, Save, Upload } from 'lucide-solid'
import type { SiteSettings } from '~/types/database'
import { resetAllDemoData, updateSiteSettings } from '../services/localCmsStore'
import { saveImageToLocalMedia } from '../services/localMediaStore'
import { MediaImage } from './MediaImage'

export interface SettingsViewProps {
  settings: SiteSettings
  onDataChanged: () => void
}

export function SettingsView(props: SettingsViewProps) {
  const [bankInfo, setBankInfo] = createSignal(props.settings.bank_account_info)
  const [qrisUrl, setQrisUrl] = createSignal<string | null>(props.settings.qris_image_url)
  const [toast, setToast] = createSignal<string | null>(null)
  const [resetting, setResetting] = createSignal(false)

  createEffect(() => {
    setBankInfo(props.settings.bank_account_info)
    setQrisUrl(props.settings.qris_image_url)
  })

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 3200)
  }

  const handleQrisUpload = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    const ref = await saveImageToLocalMedia(file)
    setQrisUrl(ref)
    input.value = ''
  }

  const handleSave = (e: Event) => {
    e.preventDefault()
    updateSiteSettings({
      qris_image_url: qrisUrl(),
      bank_account_info: bankInfo().trim(),
    })
    props.onDataChanged()
    notify('Pengaturan QRIS & rekening berhasil disimpan.')
  }

  const handleReset = async () => {
    setResetting(true)
    try {
      await resetAllDemoData()
      props.onDataChanged()
      notify('Semua data & gambar lokal berhasil di-reset ke data contoh awal.')
    } finally {
      setResetting(false)
    }
  }

  return (
    <div class="space-y-4 max-w-2xl">
      <Show when={toast()}>
        <div class="rounded-2xl bg-[#e9f6ef] border border-[#1fec81]/30 text-[#17552d] px-4 py-2.5 text-[13px] font-medium flex items-center gap-2">
          <CheckCircle2 class="w-4 h-4 shrink-0" />
          <span>{toast()}</span>
        </div>
      </Show>

      <form onSubmit={handleSave} class="sb-taste-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 class="text-[16px] font-semibold tracking-[-0.02em] text-[#0a0a0a]">
            Rekening &amp; QRIS Default
          </h2>
          <p class="text-[12px] text-[#6e7271]">
            Informasi rekening tujuan dan gambar QRIS simulasi untuk halaman donasi.
          </p>
        </div>

        <div>
          <label class="block text-[12px] font-medium text-[#6e7271] mb-1.5">
            Info Rekening Platform
          </label>
          <input
            type="text"
            value={bankInfo()}
            onInput={(e) => setBankInfo(e.currentTarget.value)}
            class="w-full rounded-2xl border border-black/[0.08] bg-[#f4f5f5] px-4 py-2.5 text-[13px] text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white transition-colors"
          />
        </div>

        <div>
          <label class="block text-[12px] font-medium text-[#6e7271] mb-1.5">
            Gambar QRIS Default (Opsional)
          </label>
          <label class="inline-flex items-center gap-2 rounded-full bg-[#f4f5f5] hover:bg-[#e8eae9] px-4 py-2 text-[12px] font-medium text-[#0a0a0a] cursor-pointer transition-colors">
            <Upload class="w-3.5 h-3.5" />
            <span>Upload Gambar QRIS</span>
            <input type="file" accept="image/*" onChange={handleQrisUpload} class="hidden" />
          </label>
          <Show when={qrisUrl()}>
            <div class="mt-3 w-36 h-36 rounded-2xl overflow-hidden border border-black/[0.06] bg-white p-2">
              <MediaImage src={qrisUrl()} alt="QRIS Default" class="w-full h-full object-contain" />
            </div>
          </Show>
        </div>

        <button
          type="submit"
          class="inline-flex items-center gap-2 rounded-full bg-[#0a0a0a] hover:bg-[#262626] active:scale-[0.97] text-white text-[12px] font-medium px-5 py-2.5 transition-all duration-150 cursor-pointer"
        >
          <Save class="w-3.5 h-3.5" />
          Simpan Pengaturan
        </button>
      </form>

      <div class="sb-taste-card-rose p-5 sm:p-6 space-y-3">
        <h2 class="text-[15px] font-semibold tracking-[-0.02em] text-[#0a0a0a]">
          Reset Data Demo Lomba
        </h2>
        <p class="text-[12px] text-[#6e7271] leading-relaxed">
          Menghapus seluruh perubahan CMS, gambar upload di IndexedDB, transaksi, dan penyaluran lokal, lalu mengembalikan 3 kampanye contoh awal.
        </p>
        <button
          type="button"
          onClick={() => void handleReset()}
          disabled={resetting()}
          class="inline-flex items-center gap-2 rounded-full bg-[#b94c57] hover:bg-[#a13d48] active:scale-[0.97] text-white text-[12px] font-medium px-5 py-2.5 transition-all duration-150 cursor-pointer disabled:opacity-50"
        >
          <RotateCcw class="w-3.5 h-3.5" />
          {resetting() ? 'Mereset...' : 'Reset Data ke Awal'}
        </button>
      </div>
    </div>
  )
}
