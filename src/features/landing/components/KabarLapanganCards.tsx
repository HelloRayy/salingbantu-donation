import { createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { Link } from '@tanstack/solid-router'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { KABAR_REPORTS } from '../data/kabarReports'

gsap.registerPlugin(ScrollTrigger)

const INITIAL_VISIBLE = 6

export function KabarLapanganCards() {
  let rootRef: HTMLDivElement | undefined

  const [expanded, setExpanded] = createSignal(false)

  const visibleItems = () =>
    expanded() ? KABAR_REPORTS : KABAR_REPORTS.slice(0, INITIAL_VISIBLE)

  const remainingCount = () => Math.max(0, KABAR_REPORTS.length - INITIAL_VISIBLE)

  const toggleExpanded = () => {
    const next = !expanded()
    setExpanded(next)

    if (
      next &&
      rootRef &&
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      requestAnimationFrame(() => {
        const cards = rootRef?.querySelectorAll('.sb-kabar-card')
        if (!cards) return
        const newlyAdded = Array.from(cards).slice(INITIAL_VISIBLE)
        if (newlyAdded.length === 0) return
        gsap.fromTo(
          newlyAdded,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power3.out',
          },
        )
      })
    }
  }

  onMount(() => {
    if (!rootRef || typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.sb-kabar-card',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: rootRef,
            start: 'top 80%',
            once: true,
          },
        },
      )

      gsap.fromTo(
        '.sb-kabar-img-wrap',
        { scale: 1.06 },
        {
          scale: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: rootRef,
            start: 'top 80%',
            once: true,
          },
        },
      )
    }, rootRef)

    onCleanup(() => ctx.revert())
  })

  return (
    <section
      id="kabar-lapangan-cards"
      aria-labelledby="kabar-lapangan-title"
      style={{ 'background-color': '#f6f4f2' }}
      class="relative z-20 w-full bg-[#f6f4f2] text-[#111111] pt-0 pb-14 sm:pb-20"
    >
      {/* Inverted Oval Arch Transition (#ffffff Section 4 -> #f6f4f2 Section 5) */}
      <div
        aria-hidden="true"
        class="pointer-events-none relative w-full h-[48px] sm:h-[76px] overflow-hidden leading-none bg-[#f6f4f2]"
      >
        <svg
          viewBox="0 0 1440 76"
          preserveAspectRatio="none"
          class="w-full h-full block"
        >
          <path d="M0,0 Q720,76 1440,0 L1440,0 L0,0 Z" fill="#ffffff" />
        </svg>
      </div>

      <div ref={rootRef} class="max-w-[70.5rem] mx-auto px-6 sm:px-14 pt-8 sm:pt-12">
        <div class="mb-7 sm:mb-8">
          <h2
            id="kabar-lapangan-title"
            class="m-0 text-[1.75rem] sm:text-[2rem] font-bold leading-[1.08] tracking-[-0.03em] text-[#111111]"
          >
            Blog Penyaluran Kami
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-x-7 gap-y-10">
          <For each={visibleItems()}>
            {(item) => (
              <article class="sb-kabar-card flex flex-col">
                <Link
                  to="/kabar/$slug"
                  params={{ slug: item.slug }}
                  class="group w-full text-left flex flex-col rounded-[1.125rem] transition-transform duration-[140ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-4 motion-reduce:transition-none"
                >
                  <div class="relative w-full aspect-[4/3] rounded-[1.125rem] overflow-hidden bg-[#e9e6e2]">
                    <div class="sb-kabar-img-wrap w-full h-full">
                      <img
                        src={item.image}
                        alt={item.alt}
                        loading="lazy"
                        decoding="async"
                        class="w-full h-full object-cover block will-change-transform transition-transform duration-[260ms] ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.035] motion-reduce:transition-none"
                      />
                    </div>
                    <span
                      aria-hidden="true"
                      class="pointer-events-none absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm text-[#111111] shadow-[0_2px_10px_rgba(0,0,0,0.12)] inline-flex items-center justify-center transition-[transform,background-color] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-white [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-[1.5px] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-[1.5px] motion-reduce:transition-none"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        width="18"
                        height="18"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.85"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <path d="M17 7L6 18" />
                        <path d="M11 6.13151C11 6.13151 16.6335 5.65662 17.4885 6.51153C18.3434 7.36645 17.8684 13 17.8684 13" />
                      </svg>
                    </span>
                  </div>

                  <h3 class="mt-4 mb-0 text-[1.0625rem] sm:text-[1.125rem] font-semibold leading-[1.35] tracking-[-0.015em] text-[#111111] text-balance">
                    {item.title}
                  </h3>

                  <div class="mt-2.5 text-[0.875rem] font-normal text-[#595c5b]">
                    {item.time}
                  </div>
                </Link>
              </article>
            )}
          </For>
        </div>

        <Show when={remainingCount() > 0}>
          <div class="mt-8 sm:mt-10 flex justify-center">
            <button
              type="button"
              aria-expanded={expanded()}
              onClick={toggleExpanded}
              class="min-h-[44px] px-3 py-2 inline-flex items-center justify-center bg-transparent border-0 text-[#111111] text-[0.9375rem] font-semibold underline underline-offset-[5px] decoration-[rgba(17,17,17,0.35)] cursor-pointer transition-[color,text-decoration-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-[#111111] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-[#045d36] focus-visible:outline-offset-2 motion-reduce:transition-none"
            >
              {expanded()
                ? 'Tampilkan lebih sedikit'
                : `Lihat selengkapnya (${remainingCount()})`}
            </button>
          </div>
        </Show>
      </div>
    </section>
  )
}
