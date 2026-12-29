import { For, Show, createSignal, onCleanup, onMount } from 'solid-js'
import { X } from 'lucide-solid'

interface KabarReport {
  id: string
  wide: boolean
  location: string
  date: string
  title: string
  description: string
  amount: string
  image: string
}

const KABAR_REPORTS: KabarReport[] = [
  {
    id: 'kubu-raya',
    wide: true,
    location: 'Kubu Raya · Kalimantan Barat',
    date: '27 Des 2026 · Terbit',
    title: '4 Unit Pompa & Sekat Bakar Lahan Gambut',
    description:
      'Penyaluran Dana langsung membiayai pompa air tekanan tinggi, selang 120 meter, dan bahan bakar harian regu pemadam di lahan gambut Kubu Raya.',
    amount: 'Rp 38.500.000 tersalurkan',
    image: '/assets/kalimantan/paket-pompa.jpg',
  },
  {
    id: 'palangka-raya',
    wide: false,
    location: 'Palangka Raya · Kalteng',
    date: '25 Des 2026 · Terbit',
    title: '1.200 Masker N95 & 18 Tabung Oksigen',
    description:
      'Paket Bantuan Lapangan berupa masker medis N95, tabung oksigen portabel, dan obat ISPA telah diterima pos kesehatan warga terdampak kabut asap.',
    amount: 'Rp 44.000.000 tersalurkan',
    image: '/assets/kalimantan/paket-medis.jpg',
  },
  {
    id: 'tanjung-puting',
    wide: false,
    location: 'Tanjung Puting · Kalteng',
    date: '22 Des 2026 · Terbit',
    title: '2.000 Bibit Endemik & Evakuasi Satwa',
    description:
      'Penanaman kembali bibit pohon endemik Kalimantan di area bekas terbakar sekaligus dukungan logistik penyelamatan satwa liar.',
    amount: 'Rp 24.000.000 tersalurkan',
    image: '/assets/kalimantan/paket-bibit.jpg',
  },
  {
    id: 'sampit-banjarbaru',
    wide: true,
    location: 'Sampit & Banjarbaru · Titik Operasi',
    date: '19 Des 2026 · Terbit',
    title: 'Posko Napas & Perlengkapan Regu Pemadam',
    description:
      'Pengadaan kacamata pelindung asap, sepatu tahan panas, air mineral, serta layanan oksigen darurat bagi warga dan relawan di lapangan.',
    amount: 'Rp 18.000.000 tersalurkan',
    image: '/assets/kalimantan/paket-relawan.jpg',
  },
]

export function KabarLapanganSection() {
  const [selected, setSelected] = createSignal<KabarReport | null>(null)
  const [visible, setVisible] = createSignal(false)
  let closeTimer: ReturnType<typeof setTimeout> | undefined

  const openReport = (report: KabarReport) => {
    if (closeTimer !== undefined) clearTimeout(closeTimer)
    setSelected(report)
    requestAnimationFrame(() => setVisible(true))
  }

  const closeReport = () => {
    setVisible(false)
    if (closeTimer !== undefined) clearTimeout(closeTimer)
    closeTimer = setTimeout(() => {
      setSelected(null)
    }, 190)
  }

  onMount(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selected()) {
        closeReport()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    onCleanup(() => window.removeEventListener('keydown', onKeyDown))
  })

  onCleanup(() => {
    if (closeTimer !== undefined) clearTimeout(closeTimer)
  })

  return (
    <section
      id="kabar-lapangan"
      class="relative z-20 w-full bg-[#faf9f7] text-[#111111] pb-16 sm:pb-24 px-4 sm:px-8"
    >
      <div class="max-w-[1128px] mx-auto bg-white border border-black/[0.08] rounded-[28px] px-5 sm:px-10 lg:px-14 py-10 sm:py-14 text-center">
        <p class="text-[11px] font-bold tracking-[0.14em] uppercase text-[#045d36]">
          Kabar Lapangan
        </p>

        <h2 class="mt-2.5 mx-auto max-w-[19ch] font-bold text-[clamp(1.9rem,3.6vw,2.75rem)] leading-[1.06] tracking-[-0.03em] text-[#111111] text-balance">
          Setiap rupiah terlacak sampai ke Titik Operasi
        </h2>

        <p class="mt-3 mx-auto max-w-[54ch] text-[14.5px] sm:text-[15.5px] leading-[1.55] text-[#5c5c5c]">
          Klik salah satu dokumentasi di bawah untuk melihat rincian Penyaluran Dana yang mengurangi Saldo Belum Disalurkan secara terbuka.
        </p>

        {/* Saldo Belum Disalurkan Summary Pill */}
        <div class="mt-7 mx-auto max-w-[540px] rounded-[18px] bg-[#edf4f1] border border-[#045d36]/15 px-5 py-4 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#045d36]">
              Saldo Belum Disalurkan
            </span>
            <span class="text-[11px] font-bold text-[#045d36] tabular-nums">
              71.7% tersalurkan
            </span>
          </div>
          <div class="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
            <span class="text-[24px] sm:text-[28px] font-bold tracking-[-0.03em] text-[#111111] tabular-nums">
              Rp 42.000.000
            </span>
            <span class="text-[11.5px] text-[#4a524f] tabular-nums">
              Rp 106,5 jt disalurkan dari Rp 148,5 jt
            </span>
          </div>
          <div class="mt-2.5 h-[5px] rounded-full bg-[#045d36]/12 overflow-hidden">
            <div class="h-full w-[71.7%] rounded-full bg-[#045d36]" />
          </div>
        </div>

        {/* Aceternity Layout Grid Gallery */}
        <div class="relative max-w-[840px] mx-auto mt-7 grid grid-cols-1 md:grid-cols-3 auto-rows-[220px] gap-3.5 text-left">
          <For each={KABAR_REPORTS}>
            {(report) => (
              <button
                type="button"
                onClick={() => openReport(report)}
                class={`group relative rounded-[18px] overflow-hidden border border-black/[0.08] bg-[#111412] text-left cursor-pointer transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-[#045d36]/35 hover:shadow-[0_14px_28px_-12px_rgba(17,17,17,0.22)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2 ${
                  report.wide ? 'md:col-span-2' : ''
                }`}
              >
                <img
                  src={report.image}
                  alt={report.title}
                  class="w-full h-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.035]"
                />
                <div
                  aria-hidden="true"
                  class="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none"
                />
                <div class="absolute inset-x-4 bottom-3.5 text-white pointer-events-none">
                  <span class="block text-[10.5px] font-bold tracking-[0.05em] uppercase text-[#ccf85e]">
                    {report.location}
                  </span>
                  <h3 class="mt-0.5 text-[15px] font-bold leading-snug tracking-[-0.015em]">
                    {report.title}
                  </h3>
                  <span class="mt-0.5 block text-[11.5px] text-white/80 tabular-nums">
                    {report.amount}
                  </span>
                </div>
              </button>
            )}
          </For>

          {/* Expandable Detail Modal */}
          <Show when={selected()}>
            {(report) => (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={report().title}
                onClick={(e) => {
                  if (e.target === e.currentTarget) closeReport()
                }}
                class={`fixed md:absolute inset-0 md:-inset-3 z-40 rounded-none md:rounded-[22px] bg-black/45 backdrop-blur-[4px] grid place-items-center p-4 sm:p-6 transition-opacity duration-180 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                  visible() ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <div
                  class={`w-full max-w-[540px] bg-white border border-black/[0.08] rounded-[22px] overflow-hidden shadow-[0_24px_48px_-12px_rgba(17,17,17,0.28)] transition-[transform,opacity] duration-220 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    visible() ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
                  }`}
                >
                  <div class="relative h-[210px] sm:h-[230px] bg-[#111412]">
                    <img
                      src={report().image}
                      alt={report().title}
                      class="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={closeReport}
                      aria-label="Tutup detail Kabar Lapangan"
                      class="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 border border-white/20 text-white grid place-items-center cursor-pointer transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-black/85 active:scale-90 focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <X class="w-4 h-4" />
                    </button>
                  </div>

                  <div class="p-5 sm:p-6 text-left">
                    <span class="inline-block rounded-full bg-[#ccf85e] px-2.5 py-1 text-[11px] font-bold text-[#111111]">
                      {report().date}
                    </span>
                    <h3 class="mt-2.5 text-[19px] font-bold leading-snug tracking-[-0.02em] text-[#111111]">
                      {report().title}
                    </h3>
                    <p class="mt-2 text-[13.5px] leading-[1.55] text-[#5c5c5c]">
                      {report().description}
                    </p>
                    <div class="mt-4 pt-3 border-t border-black/[0.08] flex items-center justify-between gap-2 text-[12px] font-semibold text-[#045d36] tabular-nums">
                      <span>{report().location}</span>
                      <span>{report().amount}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Show>
        </div>
      </div>
    </section>
  )
}
