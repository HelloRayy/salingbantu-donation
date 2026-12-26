import { formatRupiah } from '~/lib/utils'

export interface OpenCampaignCardProps {
  title: string
  imageUrl?: string
  collectedAmount: number
  targetAmount: number
  accentColor?: string
  onClick?: () => void
}

function formatCompactRupiah(amount: number): string {
  if (amount >= 1_000_000) {
    const jt = amount / 1_000_000
    return `Rp ${Number.isInteger(jt) ? jt : jt.toFixed(1)}jt`
  }
  return formatRupiah(amount)
}

export function OpenCampaignCard(props: OpenCampaignCardProps) {
  const progress = () => {
    if (props.targetAmount <= 0) return 0
    return Math.min(100, Math.round((props.collectedAmount / props.targetAmount) * 100))
  }

  return (
    <button
      type="button"
      onClick={() => props.onClick?.()}
      class="group relative w-full aspect-[4/5] bg-[#141414] text-white overflow-hidden text-left block cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--campaign-accent)] focus-visible:outline-offset-2"
    >
      {/* Full-bleed campaign image (static, no zoom on hover) */}
      <div class="absolute inset-0">
        {props.imageUrl ? (
          <img
            src={props.imageUrl}
            alt={props.title}
            class="w-full h-full object-cover"
          />
        ) : (
          <div
            class="w-full h-full"
            style={{
              background: `linear-gradient(160deg, ${props.accentColor ?? '#2b6cb0'} 0%, #141414 85%)`,
            }}
          />
        )}
        <div
          aria-hidden="true"
          class="sb-stone-grain absolute inset-0 opacity-35 mix-blend-overlay pointer-events-none"
        />
      </div>

      {/* Base subtle bottom gradient */}
      <div
        aria-hidden="true"
        class="absolute left-0 right-0 bottom-0 h-[55%] pointer-events-none"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.72) 100%)',
        }}
      />

      {/* Bottom-to-top gradient shadow on hover / active click */}
      <div
        aria-hidden="true"
        class="absolute left-0 right-0 bottom-0 h-[92%] pointer-events-none opacity-0 translate-y-[14%] group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 group-active:opacity-100 group-active:translate-y-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.58) 45%, rgba(0, 0, 0, 0.92) 100%)',
        }}
      />

      {/* Centered Donate pill revealed on hover */}
      <div class="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
        <span
          data-cursor-invert
          class="inline-flex items-center justify-center px-7 py-3 rounded-[56.25px] bg-[#a133ff] text-white text-[12px] font-semibold uppercase tracking-[0.08em] opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 group-focus-visible:opacity-100 group-focus-visible:scale-100 transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          DONASI
        </span>
      </div>

      {/* Minimalist bottom content */}
      <div class="absolute left-0 right-0 bottom-0 z-10 p-5 flex flex-col gap-2.5">
        <h3 class="text-[20px] sm:text-[21px] font-extrabold leading-[1.12] tracking-[-0.02em] line-clamp-2 text-white">
          {props.title}
        </h3>

        <div class="h-[2px] w-full bg-white/25">
          <div
            class="h-full transition-[width] duration-300"
            style={{
              width: `${progress()}%`,
              'background-color': props.accentColor ?? 'var(--campaign-accent)',
            }}
          />
        </div>

        <div class="flex items-baseline justify-between gap-2 text-[12px] tabular-nums text-white/85">
          <span>
            <strong class="font-bold text-white">
              {formatCompactRupiah(props.collectedAmount)}
            </strong>{' '}
            / {formatCompactRupiah(props.targetAmount)}
          </span>
          <span class="text-[11px] font-semibold text-white/75">{progress()}%</span>
        </div>
      </div>
    </button>
  )
}
