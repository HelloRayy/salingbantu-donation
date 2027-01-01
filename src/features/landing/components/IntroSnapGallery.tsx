import { For, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

interface GalleryItem {
  src: string
  alt: string
  stat?: string
  title?: string
  body?: string
  badge?: string
  layout?: 'centered-yellow' | 'bottom-editorial' | 'top-editorial' | 'stat-editorial'
}

const GALLERY_ITEMS: readonly GalleryItem[] = [
  {
    src: '/assets/kalimantan/poster-1.avif',
    alt: 'Jaga Napas Kalimantan — Kabut asap masih menyelimuti paru-paru dunia',
    title: 'JAGA NAPAS KALIMANTAN',
    body: 'Kabut asap masih menyelimuti paru-paru dunia. Mari berdonasi untuk saudara dan hutan kita di tanah tercinta.',
    layout: 'centered-yellow',
  },
  {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/NRBer.JPG?width=900',
    alt: 'Alat medis darurat untuk warga terdampak asap Kalimantan',
    title: 'ALAT MEDIS UNTUK WARGA',
    body: 'Setiap donasi langsung menjadi alat medis darurat bagi warga dan relawan di zona asap pekat.',
    layout: 'bottom-editorial',
  },
  {
    src: 'https://commons.wikimedia.org/wiki/Special:FilePath/Wildland_Firefighter.jpg?width=900',
    alt: 'Regu pemadam memadamkan api di lahan gambut Kalimantan',
    title: 'PADAMKAN API GAMBUT',
    body: 'Pompa air portabel dan selang tekanan tinggi terus bekerja menyekat api di titik rawan sebelum meluas.',
    layout: 'top-editorial',
  },
  {
    src: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Marking_the_Fire.jpg/960px-Marking_the_Fire.jpg?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail',
    alt: 'Statistik 12.400+ warga sesak napas akibat kabut asap gambut di Palangka Raya, Kalimantan',
    stat: '12.400+',
    title: 'WARGA SESAK NAPAS',
    body: 'Anak-anak dan lansia di Kalimantan mengalami gangguan pernapasan akut akibat kabut asap pekat.',
    layout: 'stat-editorial',
  },
  { src: '/assets/powa/gallery-5.jpg', alt: 'Pledge poster 5' },
  { src: '/assets/powa/gallery-6.jpg', alt: 'Pledge poster 6' },
  { src: '/assets/powa/gallery-7.jpg', alt: 'Pledge poster 7' },
]

export function IntroSnapGallery() {
  let rootRef: HTMLElement | undefined
  let galleryRef: HTMLDivElement | undefined

  onMount(() => {
    if (!rootRef) return
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.powa-snap-item')

      // Snap cleanly card-by-card so 1 scroll lands directly on each poster
      if (galleryRef && items.length > 1) {
        ScrollTrigger.create({
          trigger: galleryRef,
          start: 'top top',
          end: 'bottom bottom',
          snap: {
            snapTo: 1 / (items.length - 1),
            duration: { min: 0.22, max: 0.48 },
            delay: 0.06,
            ease: 'power2.inOut',
            inertia: false,
          },
        })
      }

      items.forEach((item) => {
        // Smooth parallax scrub across the whole pass
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: item,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        })

        tl.fromTo(
          item,
          { '--p': 1, '--p3': 0.6, '--p4': 0.55, '--p5': -0.8 },
          { '--p': 0, '--p3': 0, '--p4': 0, '--p5': 0, ease: 'power1.out', duration: 0.5 },
        ).to(item, {
          '--p': -1,
          '--p3': 0.3,
          '--p4': -0.55,
          '--p5': 0.8,
          ease: 'power1.in',
          duration: 0.5,
        })

        // Dedicated rotateY flip centered in the middle of the viewport so users clearly see it
        gsap.fromTo(
          item,
          { '--p2': 0.55 },
          {
            '--p2': -0.55,
            ease: 'none',
            scrollTrigger: {
              trigger: item,
              start: 'top 70%',
              end: 'bottom 30%',
              scrub: true,
            },
          },
        )
      })
    }, rootRef)

    onCleanup(() => ctx.revert())
  })

  return (
    <section
      id="kampanye-berikutnya"
      ref={rootRef}
      class="relative w-full bg-[#e9e6e2] text-[#3b3b3b] z-10 shadow-[0_-24px_60px_rgba(0,0,0,0.22)]"
    >
      {/* Subtle rough stone grain overlay */}
      <div
        aria-hidden="true"
        class="sb-stone-grain absolute inset-0 pointer-events-none select-none z-0 opacity-70"
      />
      {/* Exact Intro_content: sticky full-viewport giant headline behind gallery */}
      <div class="sticky top-0 h-[100svh] w-full flex items-center justify-center px-[max(1rem,16px)] pointer-events-none z-[1]">
        <h2 class="font-extrabold italic uppercase text-center text-[#3b3b3b] max-w-[max(23.125rem,259px)] md:max-w-[max(73.125rem,819px)] text-[max(3.375rem,37.8px)] md:text-[min(9.1vw,max(8.75rem,98px))] leading-[0.8] tracking-[-0.02em]">
          bersama kita pulihkan kalimantan
        </h2>
      </div>

      {/* Exact SnapGallery: 3D flip + parallax cards gliding over sticky headline */}
      <div
        ref={galleryRef}
        class="relative z-10 w-full -mt-[100svh] pointer-events-none [--card-width:max(19.875rem,222.6px)] [--card-height:max(26.5rem,296.8px)] md:[--card-width:max(26.25rem,294px)] md:[--card-height:max(35rem,392px)]"
      >
        <For each={GALLERY_ITEMS}>
          {(item) => (
            <div
              class="powa-snap-item flex justify-center items-center relative h-[100svh]"
              style={{
                '--p': '1',
                '--p2': '0.55',
                '--p3': '0.6',
                '--p4': '0.55',
                '--p5': '-0.8',
                perspective: 'calc(var(--card-width) * 1.8)',
              }}
            >
              <div
                class="relative pointer-events-auto select-none will-change-transform"
                style={{
                  width: 'var(--card-width)',
                  height: 'var(--card-height)',
                  transform:
                    'rotateY(calc(var(--p2) * 180deg)) rotateX(calc(var(--p4) * 34deg)) rotateZ(calc(var(--p5) * 12deg)) translateY(calc(var(--p) * 25vh))',
                  'transform-style': 'preserve-3d',
                }}
              >
                {/* Front face */}
                <div
                  class={`absolute inset-0 overflow-hidden ${
                    item.layout === 'stat-editorial' ? 'bg-[#045d36]' : 'bg-[#f6f4f2]'
                  }`}
                  style={{
                    transform: 'rotateY(180deg)',
                    'backface-visibility': 'hidden',
                    '-webkit-backface-visibility': 'hidden',
                  }}
                >
                  {item.src ? (
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      class="w-full h-full object-cover pointer-events-none select-none will-change-transform"
                      style={{
                        transform: 'scale(calc(1 * (1 - var(--p3)) + 1.5 * var(--p3)))',
                      }}
                    />
                  ) : (
                    <div aria-hidden="true" class="sb-stone-grain absolute inset-0 opacity-60 pointer-events-none" />
                  )}
                  {item.title && (
                    <>
                      {item.src && (
                        <div
                          aria-hidden="true"
                          class="absolute inset-0 pointer-events-none"
                          style={{
                            background:
                              item.layout === 'bottom-editorial'
                                ? 'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.35) 45%, rgba(0,0,0,0.78) 100%)'
                                : item.layout === 'top-editorial'
                                  ? 'linear-gradient(180deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.32) 50%, rgba(0,0,0,0.12) 100%)'
                                  : item.layout === 'stat-editorial'
                                    ? 'linear-gradient(180deg, rgba(17,17,17,0.45) 0%, rgba(17,17,17,0.78) 100%)'
                                    : 'linear-gradient(180deg, rgba(0,0,0,0.21) 0%, rgba(0,0,0,0.60) 100%)',
                          }}
                        />
                      )}
                      <div
                        class={`absolute inset-0 p-7 sm:p-8 flex flex-col pointer-events-none ${
                          item.layout === 'bottom-editorial'
                            ? 'justify-end items-start text-left'
                            : item.layout === 'top-editorial'
                              ? 'justify-start items-start text-left'
                              : item.layout === 'stat-editorial'
                                ? 'justify-center items-start text-left'
                                : 'justify-center items-center text-center'
                        }`}
                      >
                        {item.stat && (
                          <span class="mb-2 font-extrabold italic tabular-nums text-[#ccf85e] text-[3.5rem] md:text-[4.5rem] leading-[0.88] tracking-[-0.04em]">
                            {item.stat}
                          </span>
                        )}
                        <div class={item.layout === 'stat-editorial' ? 'flex flex-col' : 'contents'}>
                          {item.badge && (
                            <span class="mb-3 inline-block px-2.5 py-1 rounded-[6px] bg-[#ccf85e] text-[#111111] text-[0.6875rem] font-bold tracking-[0.08em] uppercase">
                              {item.badge}
                            </span>
                          )}
                          <h3
                            class={`m-0 whitespace-pre-line ${
                              item.layout === 'bottom-editorial'
                                ? 'font-bold not-italic normal-case text-white text-[2.25rem] md:text-[3.125rem] leading-[0.98] tracking-[-0.03em]'
                                : item.layout === 'top-editorial'
                                  ? 'font-extrabold italic uppercase text-[#ccf85e] text-[2.25rem] md:text-[3.125rem] leading-[0.94] tracking-[-0.025em]'
                                  : item.layout === 'stat-editorial'
                                    ? 'font-bold not-italic uppercase text-white text-[1.75rem] md:text-[2.25rem] leading-[1.02] tracking-[-0.025em]'
                                    : 'font-extrabold italic uppercase text-[#f9f06b] text-[2.25rem] md:text-[3.125rem] leading-[0.94] tracking-[-0.025em]'
                            }`}
                          >
                            {item.title}
                          </h3>
                          {item.body && (
                            <p
                              class={`mt-3 mb-0 text-[0.8125rem] md:text-[0.875rem] leading-[1.48] font-medium max-w-[30ch] ${
                                item.layout === 'bottom-editorial' ||
                                item.layout === 'top-editorial' ||
                                item.layout === 'stat-editorial'
                                  ? 'text-white/90'
                                  : 'text-[#f9f06b]/90'
                              }`}
                            >
                              {item.body}
                            </p>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Back face */}
                <div
                  aria-hidden="true"
                  class={`absolute inset-0 overflow-hidden ${
                    item.layout === 'stat-editorial' ? 'bg-[#045d36]' : 'bg-[#f6f4f2]'
                  }`}
                  style={{
                    'backface-visibility': 'hidden',
                    '-webkit-backface-visibility': 'hidden',
                  }}
                >
                  {item.src ? (
                    <img
                      src={item.src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      class="w-full h-full object-cover pointer-events-none select-none will-change-transform"
                      style={{
                        transform: 'scale(calc(1 * (1 - var(--p3)) + 1.5 * var(--p3)))',
                      }}
                    />
                  ) : (
                    <div aria-hidden="true" class="sb-stone-grain absolute inset-0 opacity-60 pointer-events-none" />
                  )}
                  {item.title && (
                    <>
                      {item.src && (
                        <div
                          class="absolute inset-0 pointer-events-none"
                          style={{
                            background:
                              item.layout === 'bottom-editorial'
                                ? 'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.35) 45%, rgba(0,0,0,0.78) 100%)'
                                : item.layout === 'top-editorial'
                                  ? 'linear-gradient(180deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.32) 50%, rgba(0,0,0,0.12) 100%)'
                                  : item.layout === 'stat-editorial'
                                    ? 'linear-gradient(180deg, rgba(17,17,17,0.45) 0%, rgba(17,17,17,0.78) 100%)'
                                    : 'linear-gradient(180deg, rgba(0,0,0,0.21) 0%, rgba(0,0,0,0.60) 100%)',
                          }}
                        />
                      )}
                      <div
                        class={`absolute inset-0 p-7 sm:p-8 flex flex-col pointer-events-none ${
                          item.layout === 'bottom-editorial'
                            ? 'justify-end items-start text-left'
                            : item.layout === 'top-editorial'
                              ? 'justify-start items-start text-left'
                              : item.layout === 'stat-editorial'
                                ? 'justify-center items-start text-left'
                                : 'justify-center items-center text-center'
                        }`}
                      >
                        {item.stat && (
                          <span class="mb-2 font-extrabold italic tabular-nums text-[#ccf85e] text-[3.5rem] md:text-[4.5rem] leading-[0.88] tracking-[-0.04em]">
                            {item.stat}
                          </span>
                        )}
                        <div class={item.layout === 'stat-editorial' ? 'flex flex-col' : 'contents'}>
                          {item.badge && (
                            <span class="mb-3 inline-block px-2.5 py-1 rounded-[6px] bg-[#ccf85e] text-[#111111] text-[0.6875rem] font-bold tracking-[0.08em] uppercase">
                              {item.badge}
                            </span>
                          )}
                          <span
                            class={`m-0 whitespace-pre-line ${
                              item.layout === 'bottom-editorial'
                                ? 'font-bold not-italic normal-case text-white text-[2.25rem] md:text-[3.125rem] leading-[0.98] tracking-[-0.03em]'
                                : item.layout === 'top-editorial'
                                  ? 'font-extrabold italic uppercase text-[#ccf85e] text-[2.25rem] md:text-[3.125rem] leading-[0.94] tracking-[-0.025em]'
                                  : item.layout === 'stat-editorial'
                                    ? 'font-bold not-italic uppercase text-white text-[1.75rem] md:text-[2.25rem] leading-[1.02] tracking-[-0.025em]'
                                    : 'font-extrabold italic uppercase text-[#f9f06b] text-[2.25rem] md:text-[3.125rem] leading-[0.94] tracking-[-0.025em]'
                            }`}
                          >
                            {item.title}
                          </span>
                          {item.body && (
                            <p
                              class={`mt-3 mb-0 text-[0.8125rem] md:text-[0.875rem] leading-[1.48] font-medium max-w-[30ch] ${
                                item.layout === 'bottom-editorial' ||
                                item.layout === 'top-editorial' ||
                                item.layout === 'stat-editorial'
                                  ? 'text-white/90'
                                  : 'text-[#f9f06b]/90'
                              }`}
                            >
                              {item.body}
                            </p>
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </For>
      </div>
    </section>
  )
}
