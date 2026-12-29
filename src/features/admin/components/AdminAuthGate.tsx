import { Link } from '@tanstack/solid-router'
import { createSignal } from 'solid-js'
import { ArrowLeft, KeyRound, Zap } from 'lucide-solid'

export interface AdminAuthGateProps {
  onAuthenticated: () => void
}

export function AdminAuthGate(props: AdminAuthGateProps) {
  const [email, setEmail] = createSignal('admin.juri@salingbantu.id')
  const [password, setPassword] = createSignal('salingbantu-demo-2027')
  const [error, setError] = createSignal('')

  const handleSubmit = (e: Event) => {
    e.preventDefault()
    if (!email().trim() || !password().trim()) {
      setError('Email dan kata sandi wajib diisi.')
      return
    }
    setError('')
    props.onAuthenticated()
  }

  return (
    <main class="sb-admin-taste min-h-screen flex flex-col items-center justify-center px-4 py-10">
      <div class="w-full max-w-[430px]">
        <Link
          to="/"
          class="inline-flex items-center gap-1.5 rounded-full bg-white border border-black/[0.06] px-3.5 py-2 text-xs font-medium text-[#6e7271] hover:bg-[#ebebeb] hover:text-[#0a0a0a] transition-colors mb-5"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          Kembali ke Landing Page
        </Link>

        <div class="sb-taste-card p-7 sm:p-8">
          <div class="flex items-center gap-3">
            <div class="w-[38px] h-[38px] rounded-full bg-[#1fec81] text-[#0a0a0a] flex items-center justify-center font-bold text-sm tracking-tight shrink-0">
              SB
            </div>
            <div>
              <p class="text-[11px] font-medium text-[#6e7271]">
                SalingBantu · Admin Panel
              </p>
              <h1 class="text-[22px] font-semibold leading-tight tracking-[-0.025em] text-[#0a0a0a]">
                Masuk Dashboard CMS
              </h1>
            </div>
          </div>

          <p class="mt-3 text-[13px] leading-[19px] text-[#6e7271]">
            Ganti foto &amp; tema Landing Page, pratinjau draf kampanye, pantau donasi,
            dan catat penyaluran dana secara lokal.
          </p>

          <button
            type="button"
            onClick={() => props.onAuthenticated()}
            class="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#1fec81] hover:bg-[#19d974] active:scale-[0.97] text-[#0a0a0a] font-semibold text-[13px] px-5 py-3 transition-all duration-150 cursor-pointer"
          >
            <Zap class="w-4 h-4" />
            Masuk Cepat sebagai Admin Juri
          </button>

          <div class="relative my-6 flex items-center">
            <div class="flex-grow border-t border-black/[0.06]" />
            <span class="mx-3 text-[11px] font-medium text-[#6e7271]">
              atau kredensial demo
            </span>
            <div class="flex-grow border-t border-black/[0.06]" />
          </div>

          <form onSubmit={handleSubmit} class="space-y-3.5">
            <div>
              <label class="block text-xs font-medium text-[#6e7271] mb-1.5">
                Email Admin
              </label>
              <input
                type="email"
                value={email()}
                onInput={(e) => setEmail(e.currentTarget.value)}
                class="w-full rounded-2xl border border-black/[0.08] bg-[#f4f5f5] px-4 py-2.5 text-[13px] text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white transition-colors"
                placeholder="admin.juri@salingbantu.id"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-[#6e7271] mb-1.5">
                Kata Sandi
              </label>
              <input
                type="password"
                value={password()}
                onInput={(e) => setPassword(e.currentTarget.value)}
                class="w-full rounded-2xl border border-black/[0.08] bg-[#f4f5f5] px-4 py-2.5 text-[13px] text-[#0a0a0a] focus:outline-none focus:border-[#0a0a0a] focus:bg-white transition-colors"
                placeholder="••••••••"
              />
            </div>

            {error() && <p class="text-xs font-medium text-[#b94c57]">{error()}</p>}

            <button
              type="submit"
              class="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0a0a0a] hover:bg-[#262626] active:scale-[0.97] text-white font-medium text-[13px] px-5 py-2.5 transition-all duration-150 cursor-pointer"
            >
              <KeyRound class="w-3.5 h-3.5" />
              Masuk dengan Form Demo
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
