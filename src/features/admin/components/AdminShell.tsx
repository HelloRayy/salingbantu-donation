import { Link } from '@tanstack/solid-router'
import { For, Show, createSignal, type JSX } from 'solid-js'
import {
  Calendar,
  ExternalLink,
  HandCoins,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  ReceiptText,
  Settings,
  X,
} from 'lucide-solid'

export type AdminTabId =
  | 'overview'
  | 'campaigns'
  | 'donations'
  | 'disbursements'
  | 'settings'

export interface AdminShellProps {
  activeTab: AdminTabId
  onSelectTab: (tab: AdminTabId) => void
  onSignOut: () => void
  children: JSX.Element
}

const NAV_ITEMS: {
  id: AdminTabId
  label: string
  icon: typeof LayoutDashboard
}[] = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'campaigns', label: 'Kampanye & CMS', icon: Layers },
  { id: 'donations', label: 'Transaksi Donasi', icon: ReceiptText },
  { id: 'disbursements', label: 'Penyaluran Dana', icon: HandCoins },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
]

export function AdminShell(props: AdminShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = createSignal(false)

  const handleSelect = (tab: AdminTabId) => {
    props.onSelectTab(tab)
    setMobileMenuOpen(false)
  }

  const todayFormatted = () =>
    new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date())

  return (
    <div class="sb-admin-taste min-h-screen w-full px-3 sm:px-6 py-4 sm:py-6">
      <div class="max-w-[1200px] mx-auto">
        {/* Topbar: Brand (Left) + 5 Pill Nav (Center) + Utility & Avatar (Right) */}
        <header class="flex items-center justify-between gap-3 mb-5">
          {/* Brand */}
          <div class="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              class="lg:hidden w-9 h-9 rounded-full bg-white border border-black/[0.06] flex items-center justify-center text-[#0a0a0a] hover:bg-[#ececec] active:scale-[0.95] transition-all cursor-pointer"
              aria-label="Buka menu"
            >
              <Menu class="w-4 h-4" />
            </button>

            <div class="w-[34px] h-[34px] rounded-full bg-[#1fec81] text-[#0a0a0a] flex items-center justify-center font-bold text-[13px] tracking-tight shrink-0">
              SB
            </div>
            <span class="text-[16px] font-semibold tracking-[-0.02em] text-[#0a0a0a]">
              SalingBantu
            </span>
          </div>

          {/* Center Pill Navigation (Desktop) */}
          <nav class="hidden lg:flex items-center gap-1.5">
            <For each={NAV_ITEMS}>
              {(item) => {
                const isActive = () => props.activeTab === item.id
                return (
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    class={`rounded-full px-[15px] py-[10px] text-[12px] font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                      isActive()
                        ? 'bg-[#0a0a0a] text-white'
                        : 'bg-white border border-black/[0.06] text-[#0a0a0a] hover:bg-[#ebebeb]'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              }}
            </For>
          </nav>

          {/* Right Utility */}
          <div class="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              target="_blank"
              title="Buka Landing Page Publik"
              class="w-9 h-9 rounded-full bg-white border border-black/[0.06] flex items-center justify-center text-[#0a0a0a] hover:bg-[#ececec] active:scale-[0.95] transition-all"
            >
              <ExternalLink class="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => props.onSignOut()}
              title="Keluar Sesi Demo"
              class="w-9 h-9 rounded-full bg-white border border-black/[0.06] flex items-center justify-center text-[#6e7271] hover:bg-[#ececec] hover:text-[#b94c57] active:scale-[0.95] transition-all cursor-pointer"
            >
              <LogOut class="w-4 h-4" />
            </button>
            <div
              title="Admin Juri (Demo)"
              class="w-9 h-9 rounded-full bg-[#1c2520] text-white flex items-center justify-center text-[12px] font-semibold tracking-tight select-none"
            >
              AJ
            </div>
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        <Show when={mobileMenuOpen()}>
          <div class="fixed inset-0 z-50 lg:hidden flex">
            <div
              class="fixed inset-0 bg-black/30 backdrop-blur-[2px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside class="relative z-10 w-72 max-w-[82vw] bg-[#f6f6f6] h-full p-5 flex flex-col justify-between border-r border-black/[0.06]">
              <div>
                <div class="flex items-center justify-between mb-6">
                  <div class="flex items-center gap-2.5">
                    <div class="w-8 h-8 rounded-full bg-[#1fec81] text-[#0a0a0a] flex items-center justify-center font-bold text-xs">
                      SB
                    </div>
                    <span class="font-semibold text-[15px] tracking-[-0.02em]">SalingBantu</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    class="w-8 h-8 rounded-full bg-white border border-black/[0.06] flex items-center justify-center text-[#0a0a0a]"
                  >
                    <X class="w-4 h-4" />
                  </button>
                </div>

                <div class="space-y-2">
                  <For each={NAV_ITEMS}>
                    {(item) => {
                      const Icon = item.icon
                      const isActive = () => props.activeTab === item.id
                      return (
                        <button
                          type="button"
                          onClick={() => handleSelect(item.id)}
                          class={`w-full flex items-center gap-3 rounded-full px-4 py-2.5 text-[13px] font-medium transition-all cursor-pointer ${
                            isActive()
                              ? 'bg-[#0a0a0a] text-white'
                              : 'bg-white border border-black/[0.06] text-[#0a0a0a]'
                          }`}
                        >
                          <Icon class="w-4 h-4 shrink-0" />
                          <span>{item.label}</span>
                        </button>
                      )
                    }}
                  </For>
                </div>
              </div>

              <button
                type="button"
                onClick={() => props.onSignOut()}
                class="w-full flex items-center justify-center gap-2 rounded-full bg-white border border-black/[0.06] py-2.5 text-xs font-medium text-[#b94c57]"
              >
                <LogOut class="w-3.5 h-3.5" />
                Keluar Demo
              </button>
            </aside>
          </div>
        </Show>

        {/* Body Grid: Floating Circular Left Icon Rail + Main Content */}
        <div class="grid grid-cols-1 lg:grid-cols-[46px_1fr] gap-4 items-start">
          {/* Left Floating Icon Rail (Desktop) */}
          <aside class="hidden lg:flex flex-col items-center gap-2.5 pt-[60px] sticky top-6">
            <For each={NAV_ITEMS}>
              {(item) => {
                const Icon = item.icon
                const isActive = () => props.activeTab === item.id
                return (
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    title={item.label}
                    class={`w-[42px] h-[42px] rounded-full flex items-center justify-center transition-all duration-150 active:scale-[0.95] cursor-pointer ${
                      isActive()
                        ? 'bg-[#0a0a0a] text-white'
                        : 'bg-white border border-black/[0.06] text-[#0a0a0a] hover:bg-[#eaeaea]'
                    }`}
                  >
                    <Icon class="w-[18px] h-[18px]" />
                  </button>
                )
              }}
            </For>
          </aside>

          {/* Main Workspace */}
          <main class="min-w-0">
            {/* Greeting & Date Pill Header */}
            <div class="flex flex-wrap items-end justify-between gap-3 mb-4">
              <div>
                <p class="text-[12px] text-[#6e7271] capitalize">{todayFormatted()}</p>
                <h1 class="text-[22px] sm:text-[24px] font-semibold leading-[30px] tracking-[-0.025em] text-[#0a0a0a] mt-0.5">
                  Selamat Datang, Admin Juri
                </h1>
              </div>

              <div class="inline-flex items-center gap-2 rounded-full bg-white border border-black/[0.06] px-3.5 py-2 text-[12px] font-medium text-[#0a0a0a] tabular-nums">
                <Calendar class="w-3.5 h-3.5 text-[#6e7271]" />
                <span>Mode Demo Lokal · Aktif</span>
                <span class="w-2 h-2 rounded-full bg-[#1fec81]" />
              </div>
            </div>

            {props.children}
          </main>
        </div>
      </div>
    </div>
  )
}
