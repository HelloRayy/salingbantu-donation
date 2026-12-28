import { For, createMemo, createSignal } from 'solid-js'
import { Download, Search } from 'lucide-solid'
import type { Campaign, Donation, DonationStatus } from '~/types/database'
import { exportDonationsCsv, updateDonationStatus } from '../services/localCmsStore'

export interface DonationsViewProps {
  campaigns: Campaign[]
  donations: Donation[]
  onDataChanged: () => void
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

const FILTER_TABS: { id: 'all' | DonationStatus; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'confirmed', label: 'Terkonfirmasi' },
  { id: 'pending', label: 'Menunggu' },
  { id: 'cancelled', label: 'Dibatalkan' },
]

export function DonationsView(props: DonationsViewProps) {
  const [query, setQuery] = createSignal('')
  const [statusFilter, setStatusFilter] = createSignal<'all' | DonationStatus>('all')
  const [campaignFilter, setCampaignFilter] = createSignal<string>('all')

  const campaignMap = createMemo(() => new Map(props.campaigns.map((c) => [c.id, c.title])))

  const filtered = createMemo(() => {
    const q = query().trim().toLowerCase()
    return props.donations.filter((d) => {
      if (statusFilter() !== 'all' && d.status !== statusFilter()) return false
      if (campaignFilter() !== 'all' && d.campaign_id !== campaignFilter()) return false
      if (!q) return true
      const donor = (d.is_anonymous ? 'anonim' : d.donor_name).toLowerCase()
      return d.transaction_code.toLowerCase().includes(q) || donor.includes(q)
    })
  })

  const handleStatusChange = (id: string, status: DonationStatus) => {
    updateDonationStatus(id, status)
    props.onDataChanged()
  }

  return (
    <div class="sb-taste-card p-5 sm:p-6 space-y-5">
      {/* Top Bar: Pill Filter Tabs + Export CSV */}
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-1.5">
          <For each={FILTER_TABS}>
            {(tab) => (
              <button
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                class={`rounded-full px-3.5 py-[7px] text-[12px] font-medium transition-all duration-150 cursor-pointer ${
                  statusFilter() === tab.id
                    ? 'bg-[#0a0a0a] text-white'
                    : 'bg-[#f4f5f5] text-[#6e7271] hover:bg-[#e8eae9] hover:text-[#0a0a0a]'
                }`}
              >
                {tab.label}
              </button>
            )}
          </For>
        </div>

        <button
          type="button"
          onClick={() => exportDonationsCsv(filtered(), props.campaigns)}
          class="inline-flex items-center gap-2 rounded-full bg-[#0a0a0a] hover:bg-[#262626] active:scale-[0.97] text-white text-[12px] font-medium px-4 py-2 transition-all duration-150 cursor-pointer"
        >
          <Download class="w-3.5 h-3.5" />
          Ekspor CSV ({filtered().length})
        </button>
      </div>

      {/* Search & Campaign Filter */}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="relative">
          <Search class="w-4 h-4 text-[#6e7271] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query()}
            onInput={(e) => setQuery(e.currentTarget.value)}
            placeholder="Cari kode SB-... atau nama donatur"
            class="w-full rounded-full border border-black/[0.08] bg-[#f4f5f5] pl-10 pr-4 py-2 text-[13px] text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white transition-colors"
          />
        </div>

        <select
          value={campaignFilter()}
          onChange={(e) => setCampaignFilter(e.currentTarget.value)}
          class="rounded-full border border-black/[0.08] bg-[#f4f5f5] px-4 py-2 text-[13px] text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white transition-colors"
        >
          <option value="all">Semua Kampanye</option>
          <For each={props.campaigns}>
            {(c) => <option value={c.id}>{c.title}</option>}
          </For>
        </select>
      </div>

      {/* Borderless-Side Hairline Grid Rows */}
      <div class="overflow-x-auto">
        <div class="min-w-[600px]">
          <div class="grid grid-cols-[136px_1fr_140px_132px] gap-3 pb-2.5 text-[11px] font-medium text-[#6e7271]">
            <span>Kode Transaksi</span>
            <span>Donatur &amp; Kampanye</span>
            <span class="text-right">Nominal</span>
            <span class="text-right">Status</span>
          </div>

          <For each={filtered()}>
            {(d) => (
              <div class="grid grid-cols-[136px_1fr_140px_132px] gap-3 items-center py-3 border-t border-black/[0.06]">
                <span class="text-[12px] font-semibold text-[#0a0a0a] tabular-nums">
                  {d.transaction_code}
                </span>

                <div class="min-w-0">
                  <p class="text-[13px] font-semibold text-[#0a0a0a] truncate">
                    {d.is_anonymous ? 'Anonim' : d.donor_name}
                  </p>
                  <p class="text-[11px] text-[#6e7271] truncate">
                    {campaignMap().get(d.campaign_id) ?? d.campaign_id} · {d.created_at.slice(0, 10)}
                  </p>
                </div>

                <span class="text-right text-[13px] font-semibold text-[#0a0a0a] tabular-nums">
                  {formatRupiah(d.amount)}
                </span>

                <div class="flex justify-end">
                  <select
                    value={d.status}
                    onChange={(e) =>
                      handleStatusChange(d.id, e.currentTarget.value as DonationStatus)
                    }
                    class={`rounded-full px-3 py-1 text-[11px] font-medium border-0 cursor-pointer focus:outline-none ${
                      d.status === 'confirmed'
                        ? 'bg-[#e9f6ef] text-[#17552d]'
                        : d.status === 'pending'
                          ? 'bg-[#fdf3e7] text-[#9a5b13]'
                          : 'bg-[#fdeaec] text-[#b94c57]'
                    }`}
                  >
                    <option value="confirmed">Terkonfirmasi</option>
                    <option value="pending">Menunggu</option>
                    <option value="cancelled">Dibatalkan</option>
                  </select>
                </div>
              </div>
            )}
          </For>
        </div>
      </div>
    </div>
  )
}
