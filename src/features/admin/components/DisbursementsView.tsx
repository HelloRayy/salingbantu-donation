import { For, Show, createMemo, createSignal } from 'solid-js'
import { CheckCircle2, Plus, Trash2, Upload } from 'lucide-solid'
import type { Campaign, Disbursement } from '~/types/database'
import { createDisbursement, deleteDisbursement } from '../services/localCmsStore'
import { deleteLocalMedia, saveImageToLocalMedia } from '../services/localMediaStore'
import { MediaImage } from './MediaImage'

export interface DisbursementsViewProps {
  campaigns: Campaign[]
  disbursements: Disbursement[]
  onDataChanged: () => void
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function DisbursementsView(props: DisbursementsViewProps) {
  const [campaignId, setCampaignId] = createSignal(props.campaigns[0]?.id ?? '')
  const [title, setTitle] = createSignal('')
  const [description, setDescription] = createSignal('')
  const [amount, setAmount] = createSignal(1000000)
  const [disbursedAt, setDisbursedAt] = createSignal(new Date().toISOString().slice(0, 10))
  const [proofUrl, setProofUrl] = createSignal<string | null>(null)
  const [uploading, setUploading] = createSignal(false)
  const [savedMsg, setSavedMsg] = createSignal<string | null>(null)

  const campaignMap = createMemo(() => new Map(props.campaigns.map((c) => [c.id, c.title])))

  const handleProofUpload = async (e: Event) => {
    const input = e.currentTarget as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const ref = await saveImageToLocalMedia(file)
      setProofUrl(ref)
    } finally {
      setUploading(false)
      input.value = ''
    }
  }

  const handleSubmit = (e: Event) => {
    e.preventDefault()
    if (!title().trim() || amount() <= 0) return

    createDisbursement({
      campaign_id: campaignId() || props.campaigns[0]?.id || '',
      title: title().trim(),
      description: description().trim(),
      amount: Number(amount()),
      proof_image_url: proofUrl(),
      disbursed_at: disbursedAt(),
    })

    setTitle('')
    setDescription('')
    setAmount(1000000)
    setProofUrl(null)
    props.onDataChanged()
    setSavedMsg('Penyaluran dana tercatat dan otomatis mengurangi Saldo Belum Disalurkan.')
    window.setTimeout(() => setSavedMsg(null), 3200)
  }

  const handleDelete = (item: Disbursement) => {
    deleteDisbursement(item.id)
    void deleteLocalMedia(item.proof_image_url)
    props.onDataChanged()
  }

  return (
    <div class="space-y-4">
      <Show when={savedMsg()}>
        <div class="rounded-2xl bg-[#e9f6ef] border border-[#1fec81]/30 text-[#17552d] px-4 py-2.5 text-[13px] font-medium flex items-center gap-2">
          <CheckCircle2 class="w-4 h-4 shrink-0" />
          <span>{savedMsg()}</span>
        </div>
      </Show>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <form onSubmit={handleSubmit} class="lg:col-span-5 sb-taste-card p-5 space-y-3.5">
          <div>
            <h2 class="text-[16px] font-semibold tracking-[-0.02em] text-[#0a0a0a]">
              Catat Penyaluran Dana
            </h2>
            <p class="text-[12px] text-[#6e7271]">
              Otomatis mengurangi Saldo Belum Disalurkan di Ringkasan.
            </p>
          </div>

          <div>
            <label class="block text-[12px] font-medium text-[#6e7271] mb-1.5">Kampanye</label>
            <select
              value={campaignId()}
              onChange={(e) => setCampaignId(e.currentTarget.value)}
              class="w-full rounded-2xl border border-black/[0.08] bg-[#f4f5f5] px-3.5 py-2.5 text-[13px] text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white"
            >
              <For each={props.campaigns}>
                {(c) => <option value={c.id}>{c.title}</option>}
              </For>
            </select>
          </div>

          <div>
            <label class="block text-[12px] font-medium text-[#6e7271] mb-1.5">
              Tujuan Penyaluran
            </label>
            <input
              type="text"
              required
              value={title()}
              onInput={(e) => setTitle(e.currentTarget.value)}
              placeholder="Contoh: 200 Paket Sembako & Obat"
              class="w-full rounded-2xl border border-black/[0.08] bg-[#f4f5f5] px-3.5 py-2.5 text-[13px] text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-[12px] font-medium text-[#6e7271] mb-1.5">
                Nominal (IDR)
              </label>
              <input
                type="number"
                required
                min={1000}
                step={50000}
                value={amount()}
                onInput={(e) => setAmount(Number(e.currentTarget.value))}
                class="w-full rounded-2xl border border-black/[0.08] bg-[#f4f5f5] px-3.5 py-2.5 text-[13px] tabular-nums text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white"
              />
            </div>

            <div>
              <label class="block text-[12px] font-medium text-[#6e7271] mb-1.5">Tanggal</label>
              <input
                type="date"
                value={disbursedAt()}
                onInput={(e) => setDisbursedAt(e.currentTarget.value)}
                class="w-full rounded-2xl border border-black/[0.08] bg-[#f4f5f5] px-3.5 py-2.5 text-[13px] text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label class="block text-[12px] font-medium text-[#6e7271] mb-1.5">Keterangan</label>
            <textarea
              rows={2}
              value={description()}
              onInput={(e) => setDescription(e.currentTarget.value)}
              placeholder="Lokasi penerimaan & detail distribusi..."
              class="w-full rounded-2xl border border-black/[0.08] bg-[#f4f5f5] px-3.5 py-2.5 text-[13px] text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white"
            />
          </div>

          <div>
            <label class="block text-[12px] font-medium text-[#6e7271] mb-1.5">
              Foto Bukti Penyaluran
            </label>
            <label class="inline-flex items-center gap-2 rounded-full bg-[#f4f5f5] hover:bg-[#e8eae9] px-4 py-2 text-[12px] font-medium text-[#0a0a0a] cursor-pointer transition-colors">
              <Upload class="w-3.5 h-3.5" />
              <span>{uploading() ? 'Mengunggah...' : 'Pilih Foto Bukti'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleProofUpload}
                class="hidden"
                disabled={uploading()}
              />
            </label>
            <Show when={proofUrl()}>
              <div class="mt-2.5 w-28 h-20 rounded-2xl overflow-hidden border border-black/[0.06]">
                <MediaImage
                  src={proofUrl()}
                  alt="Preview bukti"
                  class="w-full h-full object-cover"
                />
              </div>
            </Show>
          </div>

          <button
            type="submit"
            class="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0a0a0a] hover:bg-[#262626] active:scale-[0.97] text-white text-[12px] font-medium px-4 py-2.5 transition-all duration-150 cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            Simpan Penyaluran
          </button>
        </form>

        <div class="lg:col-span-7 space-y-3">
          <For each={props.disbursements}>
            {(item) => (
              <div class="sb-taste-card p-4 flex items-start gap-4">
                <div class="w-20 h-20 rounded-[16px] overflow-hidden bg-[#f4f5f5] border border-black/[0.06] shrink-0">
                  <MediaImage
                    src={item.proof_image_url}
                    alt={item.title}
                    class="w-full h-full object-cover"
                  />
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <p class="text-[14px] font-semibold text-[#0a0a0a]">{item.title}</p>
                      <p class="text-[11px] text-[#6e7271]">
                        {campaignMap().get(item.campaign_id) ?? item.campaign_id} · {item.disbursed_at}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      class="w-7 h-7 rounded-full hover:bg-[#fdeaec] flex items-center justify-center text-[#6e7271] hover:text-[#b94c57] cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p class="mt-1 text-[12px] text-[#6e7271]">{item.description}</p>
                  <p class="mt-2 inline-flex items-center rounded-full bg-[#e9f6ef] text-[#17552d] px-2.5 py-0.5 text-[12px] font-semibold tabular-nums">
                    {formatRupiah(item.amount)}
                  </p>
                </div>
              </div>
            )}
          </For>
        </div>
      </div>
    </div>
  )
}
