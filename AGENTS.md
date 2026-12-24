# AGENTS.md — Aturan Wajib & Strict AI Agent (SalingBantu)

Semua AI coding agent (Antigravity, Claude Code, Codex, Cursor, dll.) yang membuka repo `salingbantu-donation` **WAJIB mematuhi aturan ini tanpa pengecualian.**

## 1. Baca Konteks Sebelum Menulis Kode
Sebelum membuat atau mengubah file apa pun, wajib baca:
- `docs/AGENT_CONTEXT.md` (ringkasan konteks tunggal proyek, arsitektur, dan keputusan yang dikunci)
- `PRD.md` (ruang lingkup, alur donasi QRIS, CMS, dan 5 menu Admin)
- `GLOSSARY.md` (istilah baku domain — jangan mengarang istilah baru)
- `CONTRIBUTING.md` (pembagian role dan alur Git tim)

## 2. Aturan Strict: Wajib Tanya User Dulu (Jangan Asumsi)

### A. Konfirmasi Role Sebelum Edit Pertama
Jika dalam sesi ini user **belum menyebutkan perannya**, **BERHENTI dan tanya user terlebih dahulu**:
> "Di repo SalingBantu ini, lo pegang role yang mana: **Landing/Publik (Rayhan)**, **Admin Panel & CMS**, atau **Backend/Supabase/QA/Proposal**?"

Jangan mengedit file kode sebelum user menjawab.

### B. Batas Folder (Strict Boundary)
Edit hanya folder milik role yang dikonfirmasi user:
- **Landing / Publik (Rayhan):** `src/features/landing/`, `src/routes/index.tsx`, `src/routes/preview/`
- **Admin Panel & CMS:** `src/features/admin/`, `src/routes/admin/`
- **Backend / QA / Proposal:** `supabase/`, `src/lib/`, `src/types/`, `docs/`

Jika tugas mengharuskan menyentuh **file di luar folder role** atau **file bersama** (`package.json`, `pnpm-lock.yaml`, `vite.config.*`, `tsconfig.json`, `src/components/ui/`, `src/types/`, `src/lib/`, `supabase/`):
- **BERHENTI.** Jangan langsung mengedit.
- Tanya user apakah perubahan itu sudah dikoordinasikan dengan pemilik folder / tim.

### C. Aturan Strict Git (Wajib Tanya Sebelum Eksekusi)
**DILARANG keras melakukan hal ini secara otomatis tanpa izin eksplisit user:**
- Push langsung ke branch `main` atau `staging` (dilarang mutlak).
- Merge PR atau branch ke `main` (hanya **Rayhan** sebagai gatekeeper `main` yang boleh melakukan ini).
- `git reset --hard`, `git push --force`, atau menghapus branch milik orang lain.

**Wajib commit & push di branch fitur setelah setiap tugas selesai & terverifikasi:**
- Setelah setiap perubahan kode selesai dan lolos `pnpm lint` / `pnpm typecheck`, agent **WAJIB** menjalankan `git commit` (Conventional Commits: `<tipe>(<area>): <pesan>`) dan `git push` ke **branch fitur** aktif (`feat/*`, `fix/*`, `chore/*`, `docs/*`) agar riwayat commit tim selalu rapi dan up-to-date.

**Wajib tanyakan konfirmasi user sebelum:**
1. Membuat branch baru (pastikan dibuat dari `staging` terbaru dengan format `feat/landing-*`, `feat/admin-*`, `feat/db-*`, `fix/*`, atau `docs/*`).
2. Membuka Pull Request atau melakukan merge (target PR wajib ke `staging`, kecuali PR rilis `staging -> main` oleh Rayhan).

## 3. Verifikasi Wajib Sebelum Buka PR
Sebelum menyarankan/membuka PR ke `staging`, jalankan dan laporkan hasilnya ke user:
1. `git diff --stat staging...HEAD` (pastikan tidak ada file di luar folder role).
2. `pnpm lint` dan `pnpm build` (wajib lolos tanpa error).
3. Cek ulang diff untuk memastikan tidak ada kode debug, secret/API key yang ter-commit, atau error TypeScript.
