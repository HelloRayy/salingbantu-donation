import { For, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const GALLERY_ITEMS = [
  { src: '/assets/powa/gallery-1.jpg', alt: 'Pledge poster 1' },
  { src: '/assets/powa/gallery-2.jpg', alt: 'Pledge poster 2' },
  { src: '/assets/powa/gallery-3.jpg', alt: 'Pledge poster 3' },
  { src: '/assets/powa/gallery-4.jpg', alt: 'Pledge poster 4' },
  { src: '/assets/powa/gallery-5.jpg', alt: 'Pledge poster 5' },
  { src: '/assets/powa/gallery-6.jpg', alt: 'Pledge poster 6' },
  { src: '/assets/powa/gallery-7.jpg', alt: 'Pledge poster 7' },
]

export interface IntroSnapGalleryProps {
  headline?: string
  images?: { src: string; alt: string }[]
}

export function IntroSnapGallery(props: IntroSnapGalleryProps) {
  let rootRef: HTMLElement | undefined
  let galleryRef: HTMLDivElement | undefined
  const activeImages = () =>
    props.images && props.images.length > 0 ? props.images : GALLERY_ITEMS
  const activeHeadline = () => props.headline?.trim() || 'bersama kita pulihkan harapan'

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
          {activeHeadline()}
        </h2>
      </div>

      {/* Exact SnapGallery: 3D flip + parallax cards gliding over sticky headline */}
      <div
        ref={galleryRef}
        class="relative z-10 w-full -mt-[100svh] pointer-events-none [--card-width:max(19.875rem,222.6px)] [--card-height:max(26.5rem,296.8px)] md:[--card-width:max(26.25rem,294px)] md:[--card-height:max(35rem,392px)]"
      >
        <For each={activeImages()}>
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
                  class="absolute inset-0 overflow-hidden bg-[#f6f4f2]"
                  style={{
                    transform: 'rotateY(180deg)',
                    'backface-visibility': 'hidden',
                    '-webkit-backface-visibility': 'hidden',
                  }}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    class="w-full h-full object-cover pointer-events-none select-none will-change-transform"
                    style={{
                      transform: 'scale(calc(1 * (1 - var(--p3)) + 1.5 * var(--p3)))',
                    }}
                  />
                </div>

                {/* Back face */}
                <div
                  aria-hidden="true"
                  class="absolute inset-0 overflow-hidden bg-[#f6f4f2]"
                  style={{
                    'backface-visibility': 'hidden',
                    '-webkit-backface-visibility': 'hidden',
                  }}
                >
                  <img
                    src={item.src}
                    alt=""
                    class="w-full h-full object-cover pointer-events-none select-none will-change-transform"
                    style={{
                      transform: 'scale(calc(1 * (1 - var(--p3)) + 1.5 * var(--p3)))',
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </For>
      </div>
    </section>
  )
}
