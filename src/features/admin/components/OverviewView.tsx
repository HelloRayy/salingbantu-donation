import { For, createMemo, createSignal } from 'solid-js'
import { ArrowUpRight, Eye, EyeOff } from 'lucide-solid'
import type { Campaign, Disbursement, Donation } from '~/types/database'
import { exportDonationsCsv } from '../services/localCmsStore'
import type { AdminTabId } from './AdminShell'

export interface OverviewViewProps {
  campaigns: Campaign[]
  donations: Donation[]
  disbursements: Disbursement[]
  onNavigateTab: (tab: AdminTabId) => void
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}

const STACKED_MONTHS = [
  { month: 'Jul', blocks: 2, active: false },
  { month: 'Agu', blocks: 2, active: false },
  { month: 'Sep', blocks: 3, active: false },
  { month: 'Okt', blocks: 2, active: false },
  { month: 'Nov', blocks: 3, active: true },
  { month: 'Des', blocks: 2, active: false },
]

const THIN_TREND_BARS = [
  { h: 42, active: false },
  { h: 58, active: false },
  { h: 36, active: false },
  { h: 70, active: false },
  { h: 52, active: false },
  { h: 64, active: false },
  { h: 45, active: false },
  { h: 78, active: false },
  { h: 60, active: false },
  { h: 50, active: false },
  { h: 66, active: false },
  { h: 72, active: false },
  { h: 56, active: false },
  { h: 82, active: true },
  { h: 94, active: true },
  { h: 76, active: true },
  { h: 100, active: true },
  { h: 88, active: true },
  { h: 68, active: false },
]

export function OverviewView(props: OverviewViewProps) {
  const [hideBalance, setHideBalance] = createSignal(false)

  const confirmedDonations = createMemo(() =>
    props.donations.filter((d) => d.status === 'confirmed'),
  )

  const totalCollected = createMemo(() =>
    confirmedDonations().reduce((sum, d) => sum + d.amount, 0),
  )

  const totalDisbursed = createMemo(() =>
    props.disbursements.reduce((sum, d) => sum + d.amount, 0),
  )

  const undisbursedBalance = createMemo(() =>
    Math.max(0, totalCollected() - totalDisbursed()),
  )

  const activeCampaignCount = createMemo(
    () => props.campaigns.filter((c) => c.status === 'published').length,
  )

  const disbursementRatio = createMemo(() => {
    const total = totalCollected()
    if (total <= 0) return 0
    return Math.min(100, Math.round((totalDisbursed() / total) * 100))
  })

  return (
    <div class="space-y-3">
      {/* Row 1: 3-Column Asymmetric Bento (1.55fr 1fr 1fr) */}
      <div class="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr_1fr] gap-3">
        {/* Hero Balance Card */}
        <div class="sb-taste-card p-[18px] sm:p-5 flex flex-col justify-between">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[12px] font-medium text-[#6e7271]">
              Saldo Belum Disalurkan
            </span>
            <div class="flex items-center gap-1.5">
              <span class="rounded-full bg-[#f4f5f5] px-2.5 py-1 text-[11px] font-medium text-[#0a0a0a]">
                IDR
              </span>
              <span class="rounded-full bg-[#f4f5f5] px-2.5 py-1 text-[11px] font-medium text-[#6e7271]">
                Semua Kampanye
              </span>
            </div>
          </div>

          <div class="mt-4">
            <div class="flex items-center gap-2.5">
              <p class="text-[28px] sm:text-[32px] font-semibold leading-[36px] tracking-[-0.03em] text-[#0a0a0a] tabular-nums">
                {hideBalance() ? 'Rp •••••••••' : formatRupiah(undisbursedBalance())}
              </p>
              <button
                type="button"
                onClick={() => setHideBalance((v) => !v)}
                class="w-[26px] h-[26px] rounded-full bg-[#f4f5f5] hover:bg-[#e8eae9] flex items-center justify-center text-[#6e7271] transition-colors cursor-pointer"
                title={hideBalance() ? 'Tampilkan nominal' : 'Sembunyikan nominal'}
              >
                {hideBalance() ? (
                  <EyeOff class="w-3.5 h-3.5" />
                ) : (
                  <Eye class="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            <div class="mt-2 flex items-center gap-1.5 text-[11px] text-[#6e7271]">
              <span class="w-[17px] h-[17px] rounded-full bg-[#1fec81] text-[#0a0a0a] inline-flex items-center justify-center">
                <ArrowUpRight class="w-3 h-3" />
              </span>
              <span class="tabular-nums">
                Siap disalurkan ke {activeCampaignCount()} kampanye aktif
              </span>
            </div>
          </div>

          {/* 3-Button Pill Action Bar */}
          <div class="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => props.onNavigateTab('disbursements')}
              class="rounded-full bg-[#0a0a0a] hover:bg-[#262626] active:scale-[0.97] text-white text-[11px] font-medium px-3.5 py-2.5 transition-all duration-150 cursor-pointer"
            >
              Catat Penyaluran
            </button>
            <button
              type="button"
              onClick={() => props.onNavigateTab('campaigns')}
              class="rounded-full bg-[#f4f5f5] hover:bg-[#e8eae9] active:scale-[0.97] text-[#0a0a0a] text-[11px] font-medium px-3.5 py-2.5 transition-all duration-150 cursor-pointer"
            >
              Kelola CMS
            </button>
            <button
              type="button"
              onClick={() => exportDonationsCsv(props.donations, props.campaigns)}
              class="rounded-full bg-[#f4f5f5] hover:bg-[#e8eae9] active:scale-[0.97] text-[#0a0a0a] text-[11px] font-medium px-3.5 py-2.5 transition-all duration-150 cursor-pointer"
            >
              Ekspor CSV
            </button>
          </div>
        </div>

        {/* Mint KPI Card — Donasi Masuk */}
        <div class="sb-taste-card-mint p-[18px] sm:p-5 relative overflow-hidden flex flex-col justify-between">
          <div class="flex items-start justify-between gap-2">
            <span class="text-[12px] font-medium text-[#6e7271]">Donasi Masuk</span>
            <svg
              width="112"
              height="64"
              viewBox="0 0 112 64"
              fill="none"
              class="shrink-0"
              aria-hidden="true"
            >
              <path
                d="M6 50 C 24 48, 30 34, 48 36 C 64 38, 72 22, 102 14"
                stroke="#4b9e56"
                stroke-width="1.8"
                stroke-linecap="round"
              />
              <circle
                cx="102"
                cy="14"
                r="3.5"
                fill="#ffffff"
                stroke="#4b9e56"
                stroke-width="1.8"
              />
            </svg>
          </div>

          <div class="mt-4">
            <p class="text-[22px] font-semibold leading-[26px] tracking-[-0.025em] text-[#0a0a0a] tabular-nums">
              {formatRupiah(totalCollected())}
            </p>
            <div class="mt-2 flex items-center gap-1.5 text-[11px] text-[#6e7271]">
              <span class="w-[16px] h-[16px] rounded-full bg-[#1fec81] text-[#0a0a0a] inline-flex items-center justify-center">
                <ArrowUpRight class="w-2.5 h-2.5" />
              </span>
              <span class="tabular-nums">
                {confirmedDonations().length} donatur terkonfirmasi
              </span>
            </div>
          </div>
        </div>

        {/* Rose KPI Card — Dana Disalurkan */}
        <div class="sb-taste-card-rose p-[18px] sm:p-5 relative overflow-hidden flex flex-col justify-between">
          <div class="flex items-start justify-between gap-2">
            <span class="text-[12px] font-medium text-[#6e7271]">Dana Disalurkan</span>
            <svg
              width="112"
              height="64"
              viewBox="0 0 112 64"
              fill="none"
              class="shrink-0"
              aria-hidden="true"
            >
              <path
                d="M6 46 C 22 44, 34 38, 52 34 C 70 30, 82 24, 102 18"
                stroke="#b94c57"
                stroke-width="1.8"
                stroke-linecap="round"
              />
              <circle
                cx="102"
                cy="18"
                r="3.5"
                fill="#ffffff"
                stroke="#b94c57"
                stroke-width="1.8"
              />
            </svg>
          </div>

          <div class="mt-4">
            <p class="text-[22px] font-semibold leading-[26px] tracking-[-0.025em] text-[#0a0a0a] tabular-nums">
              {formatRupiah(totalDisbursed())}
            </p>
            <div class="mt-2 flex items-center gap-1.5 text-[11px] text-[#6e7271]">
              <span class="w-[16px] h-[16px] rounded-full bg-[#1fec81] text-[#0a0a0a] inline-flex items-center justify-center">
                <ArrowUpRight class="w-2.5 h-2.5" />
              </span>
              <span class="tabular-nums">
                {props.disbursements.length} laporan distribusi aktif
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: 2-Column Charts (1fr 1.15fr) */}
      <div class="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-3">
        {/* Ringkasan Penyaluran */}
        <div class="sb-taste-card p-[18px] sm:p-5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="text-[12px] font-medium text-[#6e7271]">Ringkasan Penyaluran</p>
              <p class="mt-1 text-[24px] font-semibold tracking-[-0.025em] text-[#0a0a0a] tabular-nums">
                {formatRupiah(totalDisbursed())}
              </p>
            </div>
            <span class="rounded-full bg-[#f4f5f5] px-2.5 py-1 text-[11px] font-medium text-[#6e7271]">
              Jul – Des 2026
            </span>
          </div>

          {/* 3 Mini-Stats */}
          <div class="mt-4 grid grid-cols-3 gap-2 pb-4 border-b border-black/[0.06]">
            <div>
              <p class="text-[11px] text-[#6e7271]">Kampanye Aktif</p>
              <p class="text-[14px] font-semibold tracking-[-0.02em] text-[#0a0a0a] tabular-nums mt-0.5">
                {activeCampaignCount()} Program
              </p>
            </div>
            <div>
              <p class="text-[11px] text-[#6e7271]">Total Donatur</p>
              <p class="text-[14px] font-semibold tracking-[-0.02em] text-[#0a0a0a] tabular-nums mt-0.5">
                {confirmedDonations().length} Orang
              </p>
            </div>
            <div>
              <p class="text-[11px] text-[#6e7271]">Rasio Tersalur</p>
              <p class="text-[14px] font-semibold tracking-[-0.02em] text-[#0a0a0a] tabular-nums mt-0.5">
                {disbursementRatio()}%
              </p>
            </div>
          </div>

          {/* 6-Month Stacked Rounded Bars */}
          <div class="mt-5 grid grid-cols-6 gap-2.5 items-end h-[142px] pt-6">
            <For each={STACKED_MONTHS}>
              {(col) => (
                <div class="relative flex flex-col items-center gap-1.5 h-full justify-end">
                  {col.active && (
                    <div class="sb-taste-tooltip absolute -top-6 whitespace-nowrap rounded-[10px] px-2 py-1 text-[10px] font-semibold text-[#0a0a0a] tabular-nums">
                      +134% · {col.month}
                    </div>
                  )}
                  <div class="w-full flex flex-col gap-1 justify-end flex-1">
                    {col.active ? (
                      <>
                        <div class="w-full h-[54px] rounded-[7px] bg-[#0a0a0a]" />
                        <div class="w-full h-[22px] rounded-[4px] sb-taste-hatched border border-black/15" />
                      </>
                    ) : (
                      <For each={Array.from({ length: col.blocks })}>
                        {() => <div class="w-full h-[24px] rounded-[7px] bg-[#e5e5e5]" />}
                      </For>
                    )}
                  </div>
                  <span
                    class={`text-[10px] tabular-nums ${
                      col.active ? 'font-semibold text-[#0a0a0a]' : 'text-[#6e7271]'
                    }`}
                  >
                    {col.month}
                  </span>
                </div>
              )}
            </For>
          </div>
        </div>

        {/* Tren Donasi Terkonfirmasi */}
        <div class="sb-taste-card p-[18px] sm:p-5 relative">
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="text-[12px] font-medium text-[#6e7271]">
                Tren Donasi Terkonfirmasi
              </p>
              <p class="mt-1 text-[24px] font-semibold tracking-[-0.025em] text-[#0a0a0a] tabular-nums">
                {formatRupiah(totalCollected())}
              </p>
              <div class="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#6e7271]">
                <span class="w-[16px] h-[16px] rounded-full bg-[#1fec81] text-[#0a0a0a] inline-flex items-center justify-center">
                  <ArrowUpRight class="w-2.5 h-2.5" />
                </span>
                <span>Puncak transaksi akhir bulan</span>
              </div>
            </div>

            <div class="sb-taste-tooltip rounded-[12px] px-3 py-2 text-right">
              <p class="text-[10px] text-[#6e7271]">Desember 2026</p>
              <p class="text-[12px] font-semibold text-[#0a0a0a] tabular-nums">
                {formatRupiah(totalCollected())}
              </p>
            </div>
          </div>

          {/* 19 Thin Pill Bars */}
          <div class="mt-6 h-[156px] flex items-end justify-between gap-1.5 px-1">
            <For each={THIN_TREND_BARS}>
              {(bar) => (
                <div class="flex-1 h-full flex items-end justify-center">
                  <div
                    class={`w-[6px] rounded-full transition-all duration-300 ${
                      bar.active ? 'bg-[#0a0a0a]' : 'bg-[#e5e5e5]'
                    }`}
                    style={{ height: `${bar.h}%` }}
                  />
                </div>
              )}
            </For>
          </div>
          <div class="mt-2.5 flex items-center justify-between text-[10px] text-[#6e7271] tabular-nums px-1">
            <span>Jul</span>
            <span>Agu</span>
            <span>Sep</span>
            <span>Okt</span>
            <span>Nov</span>
            <span class="font-semibold text-[#0a0a0a]">Des</span>
          </div>
        </div>
      </div>
    </div>
  )
}
