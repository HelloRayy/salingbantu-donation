import { createEffect, createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { Link } from '@tanstack/solid-router'
import { getKabarBySlug, getRelatedKabar, type KabarComment } from '../data/kabarReports'
import { useSmoothScroll } from '../hooks/useSmoothScroll'
import { CommentMoreOptionsMenu } from './CommentMoreOptionsMenu'
import {
  DeleteCommentDialog,
  ReportCommentDialog,
  ShareCommentDialog,
} from './CommentActionDialogs'
import { ToastNotif } from './ToastNotif'

export interface KabarDetailPageProps {
  slug: string
}

const commentsStorageKey = (slug: string) => `salingbantu:comments:${slug}`
const MAX_COMMENT_LENGTH = 300
const MAX_NAME_LENGTH = 24

function RichText(props: { text: string }) {
  const parts = () => props.text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)

  return (
    <For each={parts()}>
      {(part) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong class="font-semibold text-[#111111]">{part.slice(2, -2)}</strong>
        }
        if (part.startsWith('*') && part.endsWith('*')) {
          return <em class="italic text-[#1f1f1f]">{part.slice(1, -1)}</em>
        }
        return <>{part}</>
      }}
    </For>
  )
}

export function KabarDetailPage(props: KabarDetailPageProps) {
  useSmoothScroll()

  const report = () => getKabarBySlug(props.slug)
  const related = () => getRelatedKabar(props.slug)

  const [copied, setCopied] = createSignal(false)
  const [sortOrder, setSortOrder] = createSignal<'recent' | 'top'>('recent')

  // Progressive 2-step inline composer matching Bleed Artboard 05
  const [composerFocused, setComposerFocused] = createSignal(false)
  const [activeField, setActiveField] = createSignal<'draft' | 'name' | null>(null)
  const [showNameStep, setShowNameStep] = createSignal(false)
  const [draft, setDraft] = createSignal('')
  const [authorName, setAuthorName] = createSignal('')
  const [nameError, setNameError] = createSignal('')
  const [addedComments, setAddedComments] = createSignal<KabarComment[]>([])
  const [likedComments, setLikedComments] = createSignal<Record<string, boolean>>({})
  const [activeDialog, setActiveDialog] = createSignal<{
    type: 'share' | 'report' | 'delete'
    author: string
    addedIndex?: number
  } | null>(null)
  const [actionNotice, setActionNotice] = createSignal('')

  let textareaRef: HTMLTextAreaElement | undefined
  let nameInputRef: HTMLInputElement | undefined
  let revealTimer: number | undefined
  let noticeTimer: number | undefined

  onMount(() => {
    if (typeof window === 'undefined') return
    window.localStorage.removeItem('salingbantu:comment_author')
  })

  onCleanup(() => {
    if (typeof window !== 'undefined') {
      window.clearTimeout(revealTimer)
      window.clearTimeout(noticeTimer)
    }
  })

  createEffect(() => {
    const slug = props.slug
    if (typeof window !== 'undefined') window.clearTimeout(revealTimer)
    setComposerFocused(false)
    setShowNameStep(false)
    setDraft('')
    setNameError('')
    if (typeof window === 'undefined') {
      setAddedComments([])
      return
    }
    try {
      const raw = window.localStorage.getItem(commentsStorageKey(slug))
      const parsed = raw ? (JSON.parse(raw) as KabarComment[]) : []
      setAddedComments(Array.isArray(parsed) ? parsed : [])
    } catch {
      setAddedComments([])
    }
  })

  const avatarLetter = () => {
    const trimmed = authorName().trim()
    return trimmed ? trimmed.charAt(0).toUpperCase() : 'D'
  }

  const allComments = () => {
    const owned = addedComments().map((comment, addedIndex) => ({
      comment,
      isOwn: true,
      addedIndex,
    }))
    const seeded = report().comments.map((comment) => ({
      comment,
      isOwn: false,
      addedIndex: undefined as number | undefined,
    }))
    const merged = [...owned, ...seeded]
    if (sortOrder() === 'top') {
      return [...merged].sort((a, b) => b.comment.likes - a.comment.likes)
    }
    return merged
  }

  const showNotice = (msg: string) => {
    setActionNotice(msg)
    if (typeof window !== 'undefined') {
      window.clearTimeout(noticeTimer)
      noticeTimer = window.setTimeout(() => setActionNotice(''), 2800)
    }
  }

  const handleDeleteOwnComment = (addedIndex: number) => {
    const nextList = addedComments().filter((_, idx) => idx !== addedIndex)
    setAddedComments(nextList)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(commentsStorageKey(props.slug), JSON.stringify(nextList))
    }
    showNotice('Komentar dihapus')
  }

  const totalCommentsCount = () => report().commentsCount + addedComments().length

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      void navigator.clipboard?.writeText(window.location.href)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const handleDraftInput = (val: string) => {
    const next = val.slice(0, MAX_COMMENT_LENGTH)
    setDraft(next)
    if (typeof window !== 'undefined') window.clearTimeout(revealTimer)
    if (next.trim().length > 3) {
      setShowNameStep(true)
    } else {
      setShowNameStep(false)
      setNameError('')
    }
  }

  const handleCancel = () => {
    if (typeof window !== 'undefined') window.clearTimeout(revealTimer)
    setDraft('')
    setNameError('')
    setShowNameStep(false)
    setComposerFocused(false)
    setActiveField(null)
    if (textareaRef) textareaRef.style.height = 'auto'
    showNotice('Komentar berhasil dikirim')
  }

  const handleSubmit = () => {
    const message = draft().trim()
    if (!message) {
      textareaRef?.focus()
      return
    }

    const cleanName = authorName().trim().replace(/^@+/, '')
    if (!cleanName) {
      setShowNameStep(true)
      setNameError('Isi nama untuk melanjutkan kirim')
      requestAnimationFrame(() => nameInputRef?.focus())
      return
    }

    const initials =
      cleanName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('') || 'D'

    const nextComment: KabarComment = {
      initials,
      name: `@${cleanName}`,
      date: 'Baru saja',
      message,
      likes: 0,
    }

    const nextList = [nextComment, ...addedComments()]
    setAddedComments(nextList)

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(commentsStorageKey(props.slug), JSON.stringify(nextList))
    }

    setDraft('')
    setAuthorName('')
    setNameError('')
    setShowNameStep(false)
    setComposerFocused(false)
    setActiveField(null)
    if (textareaRef) textareaRef.style.height = 'auto'
    showNotice('Komentar berhasil dikirim')
  }

  const toggleLike = (commentKey: string) => {
    setLikedComments((prev) => ({
      ...prev,
      [commentKey]: !prev[commentKey],
    }))
  }

  const isExpanded = () => composerFocused() || draft().trim().length > 0

  return (
    <main class="min-h-screen bg-white text-[#111111] antialiased">
      <div class="max-w-[1120px] mx-auto px-5 sm:px-14 pt-8 sm:pt-10 pb-20 sm:pb-28">
        {/* Back Pill (No Topbar) */}
        <div class="max-w-[920px] mx-auto mb-9">
          <Link
            to="/"
            class="inline-flex items-center gap-2 rounded-full bg-[#f6f4f2] px-[18px] py-[10px] text-[14px] font-semibold text-[#111111] transition-colors duration-150 hover:bg-[#eceae6] focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2"
          >
            <span aria-hidden="true">←</span>
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        {/* Fixed-Size Editorial Header */}
        <header class="max-w-[700px] mx-auto">
          <h1 class="m-0 text-[30px] sm:text-[42px] font-bold leading-[1.15] tracking-[-0.03em] text-[#111111] text-balance">
            {report().title}
          </h1>

          <div class="mt-4 flex flex-wrap items-center gap-2 text-[15px] text-[#595c5b]">
            <span>Oleh Tim Lapangan</span>
            <span aria-hidden="true">·</span>
            <span>{report().time}</span>
            <span aria-hidden="true">·</span>
            <span class="text-[#045d36] font-semibold">{report().category}</span>
          </div>

          {/* 4 HugeIcons Share Actions */}
          <div class="mt-5 flex items-center gap-5">
            <button
              type="button"
              aria-label="Bagikan ke Facebook"
              title="Bagikan ke Facebook"
              class="p-1.5 -m-1.5 text-[#222222] bg-transparent border-0 cursor-pointer transition-opacity duration-150 hover:opacity-60 active:scale-90 focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2 rounded"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M17 2h-3a5 5 0 0 0-5 5v3H6v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Bagikan ke X"
              title="Bagikan ke X"
              class="p-1.5 -m-1.5 text-[#222222] bg-transparent border-0 cursor-pointer transition-opacity duration-150 hover:opacity-60 active:scale-90 focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2 rounded"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 21L10.5484 13.4516M21 3L13.4516 10.5484M13.4516 10.5484L8 3H3L10.5484 13.4516M13.4516 10.5484L21 21H16L10.5484 13.4516" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Bagikan ke WhatsApp"
              title="Bagikan ke WhatsApp"
              class="p-1.5 -m-1.5 text-[#222222] bg-transparent border-0 cursor-pointer transition-opacity duration-150 hover:opacity-60 active:scale-90 focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2 rounded"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 13.3789 2.27907 14.6926 2.78382 15.8877C3.06278 16.5481 3.20226 16.8784 3.21953 17.128C3.2368 17.3776 3.16334 17.6521 3.01642 18.2012L2 22L5.79877 20.9836C6.34788 20.8367 6.62244 20.7632 6.87202 20.7805C7.12161 20.7977 7.45185 20.9372 8.11235 21.2162C9.30745 21.7209 10.6211 22 12 22Z" />
                <path d="M8.58815 12.3773L9.45909 11.2956C9.82616 10.8397 10.2799 10.4153 10.3155 9.80826C10.3244 9.65494 10.2166 8.96657 10.0008 7.58986C9.91601 7.04881 9.41086 7 8.97332 7C8.40314 7 8.11805 7 7.83495 7.12931C7.47714 7.29275 7.10979 7.75231 7.02917 8.13733C6.96539 8.44196 7.01279 8.65187 7.10759 9.07169C7.51023 10.8548 8.45481 12.6158 9.91948 14.0805C11.3842 15.5452 13.1452 16.4898 14.9283 16.8924C15.3481 16.9872 15.558 17.0346 15.8627 16.9708C16.2477 16.8902 16.7072 16.5229 16.8707 16.165C17 15.8819 17 15.5969 17 15.0267C17 14.5891 16.9512 14.084 16.4101 13.9992C15.0334 13.7834 14.3451 13.6756 14.1917 13.6845C13.5847 13.7201 13.1603 14.1738 12.7044 14.5409L11.6227 15.4118" />
              </svg>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              aria-label="Salin tautan laporan"
              title="Salin tautan"
              class="p-1.5 -m-1.5 text-[#222222] bg-transparent border-0 cursor-pointer transition-opacity duration-150 hover:opacity-60 active:scale-90 focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2 rounded"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M10 13.229C10.1416 13.4609 10.3097 13.6804 10.5042 13.8828C11.7117 15.1395 13.5522 15.336 14.9576 14.4722C15.218 14.3121 15.4634 14.1157 15.6872 13.8828L18.9266 10.5114C20.3578 9.02184 20.3578 6.60676 18.9266 5.11718C17.4953 3.62761 15.1748 3.62761 13.7435 5.11718L12.5 6.41154" />
                <path d="M14 10.771C13.8584 10.5391 13.6903 10.3196 13.4958 10.1172C12.2883 8.86051 10.4478 8.66402 9.04241 9.52782C8.78202 9.68789 8.53661 9.88427 8.31279 10.1172L5.07342 13.4886C3.64219 14.9782 3.64219 17.3932 5.07342 18.8828C6.50465 20.3724 8.82515 20.3724 10.2564 18.8828L11.5 17.5885" />
              </svg>
            </button>

            <Show when={copied()}>
              <span class="text-[12.5px] font-semibold text-[#045d36]">
                Tautan disalin
              </span>
            </Show>
          </div>

          {/* Ringkasan Penyaluran (Plain Text, Fixed px Size) */}
          <div class="mt-9">
            <p class="m-0 text-[18px] font-semibold text-[#222222]">
              Ringkasan Penyaluran
            </p>
            <div class="mt-4 flex flex-col gap-4 text-[17px] sm:text-[20px] leading-[1.65] text-[#222222]">
              <For each={report().takeaways}>
                {(line) => (
                  <p class="m-0">
                    <RichText text={line} />
                  </p>
                )}
              </For>
            </div>
          </div>
        </header>

        {/* Wide Breakout Hero Image */}
        <div class="max-w-[920px] mx-auto my-11 aspect-[16/10] rounded-[18px] overflow-hidden bg-[#f6f4f2]">
          <img
            src={report().image}
            alt={report().alt}
            class="w-full h-full object-cover block"
          />
        </div>

        {/* Fixed-Size Body + Rincian Pengadaan + 2-Step Inline Comments + CTA */}
        <article class="max-w-[700px] mx-auto">
          <div class="flex flex-col gap-5 text-[17px] sm:text-[20px] leading-[1.7] text-[#222222]">
            <For each={report().narrative}>
              {(paragraph) => (
                <p class="m-0">
                  <RichText text={paragraph} />
                </p>
              )}
            </For>
          </div>

          {/* Rincian Pengadaan dan Distribusi */}
          <section class="mt-11">
            <h2 class="m-0 text-[22px] sm:text-[26px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#222222]">
              Rincian pengadaan dan distribusi
            </h2>
            <p class="mt-4 mb-0 text-[17px] sm:text-[20px] leading-[1.65] text-[#222222]">
              <RichText text={report().procurementIntro} />
            </p>

            <div class="mt-5 rounded-[16px] bg-[#f6f4f2] p-5 sm:p-6 flex flex-col gap-4">
              <For each={report().procurementItems}>
                {(item) => (
                  <div class="flex items-baseline justify-between gap-4 text-[16px] sm:text-[19px] leading-[1.5]">
                    <span class="font-semibold text-[#111111]">{item.label}</span>
                    <strong class="font-bold text-[#045d36] tabular-nums shrink-0">
                      {item.amount}
                    </strong>
                  </div>
                )}
              </For>
            </div>
          </section>

          {/* Komentar & Dukungan (WCAG-friendly Sizing & Touch Targets) */}
          <section class="mt-14 pt-10 border-t border-[#eaeaea]" aria-label="Komentar dan dukungan">
            <div class="flex items-center justify-between gap-4">
              <h2 class="m-0 text-[22px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#111111] tabular-nums">
                {totalCommentsCount()} Komentar
              </h2>

              <button
                type="button"
                onClick={() => setSortOrder((prev) => (prev === 'recent' ? 'top' : 'recent'))}
                class="min-h-[44px] inline-flex items-center gap-2 rounded-[10px] border border-[#d8d6d2] bg-white px-4 py-2 text-[14.5px] font-semibold text-[#111111] cursor-pointer transition-colors hover:bg-[#f6f4f2] focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2"
              >
                <span aria-hidden="true">⇅</span>
                <span>{sortOrder() === 'recent' ? 'Terbaru' : 'Teratas'}</span>
              </button>
            </div>

            {/* Composer Opsi A: Avatar Kiri + Unified Card Kanan */}
            <div class="mt-6 flex items-start gap-3 sm:gap-3.5">
              <div
                aria-hidden="true"
                class="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#f6f4f2] text-[#045d36] text-[14px] sm:text-[15px] font-bold grid place-items-center shrink-0"
              >
                {avatarLetter()}
              </div>

              <div
                onClick={(e) => {
                  if (e.target === e.currentTarget) textareaRef?.focus()
                }}
                class={`flex-1 min-w-0 min-h-[148px] sm:min-h-[126px] flex flex-col justify-between rounded-[16px] bg-white border p-4 sm:p-5 transition-colors duration-150 ${
                  isExpanded() ? 'border-[#045d36]' : 'border-[#d8d6d2] cursor-text'
                }`}
              >
                <textarea
                  ref={textareaRef}
                  rows={1}
                  maxLength={MAX_COMMENT_LENGTH}
                  value={draft()}
                  onFocus={() => {
                    setComposerFocused(true)
                    setActiveField('draft')
                  }}
                  onInput={(e) => {
                    handleDraftInput(e.currentTarget.value)
                    e.currentTarget.style.height = 'auto'
                    e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`
                  }}
                  placeholder="Tulis komentar atau dukungan..."
                  class={`w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-[16px] sm:text-[18px] leading-[1.5] text-[#111111] placeholder:text-[#595c5b] focus:outline-none ${
                    isExpanded() || showNameStep() ? '' : 'flex-1'
                  }`}
                />

                <Show when={isExpanded() || showNameStep()}>
                  <div class="mt-2 pt-2.5 border-t border-[#eaeaea] flex flex-col gap-1.5 animate-[fadeIn_180ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none">
                    <div class="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3">
                      <div class="flex-1 min-w-[140px] flex items-center gap-[1px] py-1">
                        <Show when={authorName().length > 0}>
                          <span
                            aria-hidden="true"
                            class="text-[15px] font-bold text-[#111111] select-none shrink-0"
                          >
                            @
                          </span>
                        </Show>
                        <input
                          id="kabar-author-name"
                          ref={nameInputRef}
                          type="text"
                          maxLength={MAX_NAME_LENGTH}
                          aria-label="Nama kamu"
                          value={authorName()}
                          onFocus={() => setActiveField('name')}
                          onInput={(e) => {
                            setAuthorName(e.currentTarget.value.replace(/^@+/, '').slice(0, MAX_NAME_LENGTH))
                            if (nameError()) setNameError('')
                          }}
                          placeholder="Nama kamu..."
                          class="w-full min-w-0 border-0 bg-transparent p-0 text-[15px] font-bold text-[#111111] placeholder:font-normal placeholder:text-[#717171] focus:outline-none"
                        />
                        <Show when={activeField() === 'name' && authorName().length > 0}>
                          <span
                            class={`text-[12px] font-medium tabular-nums shrink-0 ml-1.5 ${
                              authorName().length >= MAX_NAME_LENGTH
                                ? 'text-red-600'
                                : 'text-[#717171]'
                            }`}
                          >
                            {authorName().length}/{MAX_NAME_LENGTH}
                          </span>
                        </Show>
                      </div>

                      <div class="flex items-center gap-2 shrink-0 ml-auto">
                        <Show when={activeField() !== 'name'}>
                          <span
                            class={`text-[12.5px] font-medium tabular-nums mr-1 ${
                              draft().length >= MAX_COMMENT_LENGTH
                                ? 'text-red-600'
                                : draft().length >= MAX_COMMENT_LENGTH * 0.9
                                  ? 'text-amber-700'
                                  : 'text-[#717171]'
                            }`}
                          >
                            {draft().length}/{MAX_COMMENT_LENGTH}
                          </span>
                        </Show>
                        <button
                          type="button"
                          onClick={handleCancel}
                          class="min-h-[40px] rounded-[10px] bg-[#f6f4f2] px-4 py-2 text-[14.5px] font-semibold text-[#111111] border-0 cursor-pointer hover:bg-[#eceae6] active:scale-[0.97] transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-[#045d36]"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={handleSubmit}
                          class="min-h-[40px] rounded-[10px] bg-[#045d36] px-5 py-2 text-[14.5px] font-semibold text-white border-0 cursor-pointer hover:bg-[#034025] active:scale-[0.97] transition-[background-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2"
                        >
                          Kirim
                        </button>
                      </div>
                    </div>

                    <Show when={nameError()}>
                      <span class="text-[13px] font-medium text-red-600">
                        {nameError()}
                      </span>
                    </Show>
                  </div>
                </Show>
              </div>
            </div>

            {/* Flat Comments List */}
            <div class="mt-6 divide-y divide-[#eaeaea] border-t border-[#eaeaea]">
              <For each={allComments()}>
                {(entry, idx) => {
                  const comment = entry.comment
                  const key = `${props.slug}:${comment.name}:${idx()}`
                  const isLiked = () => Boolean(likedComments()[key])
                  const likeCount = () => comment.likes + (isLiked() ? 1 : 0)

                  return (
                    <div class="py-5 flex flex-col gap-2.5">
                      <div class="flex items-center justify-between gap-3">
                        <div class="flex items-center gap-3.5 min-w-0">
                          <div class="w-11 h-11 rounded-full bg-[#f6f4f2] text-[#045d36] text-[14.5px] font-bold grid place-items-center shrink-0">
                            {comment.initials}
                          </div>
                          <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                            <span class="text-[16px] sm:text-[19px] font-bold text-[#111111] truncate">
                              {comment.name.startsWith('@') ? comment.name : `@${comment.name}`}
                            </span>
                            <span class="text-[14px] text-[#525554] shrink-0">
                              {comment.date}
                            </span>
                          </div>
                        </div>

                        <CommentMoreOptionsMenu
                          commentAuthor={comment.name}
                          isOwnComment={entry.isOwn}
                          onShare={() =>
                            setActiveDialog({ type: 'share', author: comment.name })
                          }
                          onReport={() =>
                            setActiveDialog({ type: 'report', author: comment.name })
                          }
                          onDelete={
                            entry.isOwn && entry.addedIndex !== undefined
                              ? () =>
                                  setActiveDialog({
                                    type: 'delete',
                                    author: comment.name,
                                    addedIndex: entry.addedIndex,
                                  })
                              : undefined
                          }
                        />
                      </div>

                      <p class="m-0 pl-[58px] text-[17px] sm:text-[20px] leading-[1.6] text-[#1f1f1f] break-words">
                        {comment.message}
                      </p>

                      <div class="pl-[58px] pt-0.5 flex items-center gap-4 text-[14.5px] font-medium text-[#4a4d4c] tabular-nums">
                        <button
                          type="button"
                          aria-pressed={isLiked()}
                          onClick={() => toggleLike(key)}
                          class={`min-h-[44px] px-2.5 -ml-2.5 rounded-[8px] inline-flex items-center gap-2 bg-transparent border-0 cursor-pointer transition-colors hover:bg-[#f6f4f2] focus-visible:outline-2 focus-visible:outline-[#045d36] ${
                            isLiked() ? 'text-[#045d36] font-semibold' : 'text-inherit hover:text-[#111111]'
                          }`}
                        >
                          <span aria-hidden="true">{isLiked() ? '♥' : '♡'}</span>
                          <span>{likeCount()}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCopyLink}
                          class="min-h-[44px] px-2.5 rounded-[8px] inline-flex items-center gap-1.5 bg-transparent border-0 text-inherit cursor-pointer hover:bg-[#f6f4f2] hover:text-[#111111] transition-colors focus-visible:outline-2 focus-visible:outline-[#045d36]"
                        >
                          <span aria-hidden="true">↗</span>
                          <span>Bagikan</span>
                        </button>
                      </div>
                    </div>
                  )
                }}
              </For>
            </div>
          </section>
        </article>

        {/* Wide Related Stories */}
        <section class="max-w-[920px] mx-auto mt-16">
          <h2 class="m-0 mb-6 text-[22px] sm:text-[26px] font-semibold tracking-[-0.02em] text-[#222222]">
            Laporan lainnya
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <For each={related()}>
              {(item) => (
                <Link
                  to="/kabar/$slug"
                  params={{ slug: item.slug }}
                  class="group flex flex-col text-left focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-4 rounded-[12px]"
                >
                  <div class="w-full aspect-[3/2] rounded-[12px] overflow-hidden bg-[#f6f4f2]">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      class="w-full h-full object-cover block transition-transform duration-[260ms] ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.035] motion-reduce:transition-none"
                    />
                  </div>
                  <h3 class="mt-3 mb-0 text-[16px] font-semibold leading-[1.35] tracking-[-0.015em] text-[#222222]">
                    {item.title}
                  </h3>
                  <span class="mt-1.5 text-[13.5px] text-[#717171]">
                    {item.time}
                  </span>
                </Link>
              )}
            </For>
          </div>
        </section>
        {/* Per-Screen Reusable Action Dialogs */}
        <ShareCommentDialog
          open={activeDialog()?.type === 'share'}
          onClose={() => setActiveDialog(null)}
          onCopyLink={handleCopyLink}
        />

        <ReportCommentDialog
          open={activeDialog()?.type === 'report'}
          commentAuthor={activeDialog()?.author ?? ''}
          onClose={() => setActiveDialog(null)}
          onSubmit={() => showNotice('Laporan terkirim, terima kasih')}
        />

        <DeleteCommentDialog
          open={activeDialog()?.type === 'delete'}
          onClose={() => setActiveDialog(null)}
          onConfirm={() => {
            const idx = activeDialog()?.addedIndex
            if (idx !== undefined) handleDeleteOwnComment(idx)
          }}
        />
      </div>

      {/* Threads-style Dark Minimal Toast Notification */}
      <ToastNotif message={actionNotice()} />
    </main>
  )
}
