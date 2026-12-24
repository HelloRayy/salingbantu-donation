import { createSignal, onCleanup, onMount } from 'solid-js'
import gsap from 'gsap'

type CursorType = 'default' | 'pointer' | 'text' | 'hidden'

export function CustomCursor() {
  const [enabled, setEnabled] = createSignal(false)
  const [cursorType, setCursorType] = createSignal<CursorType>('hidden')
  const [inverted, setInverted] = createSignal(false)
  const [pressed, setPressed] = createSignal(false)
  let rootRef: HTMLDivElement | undefined

  onMount(() => {
    // Only enable on devices with a fine pointer (mouse/trackpad)
    if (!window.matchMedia('(pointer: fine)').matches) return
    setEnabled(true)

    if (!rootRef) return
    const xTo = gsap.quickTo(rootRef, 'x', { duration: 0.22, ease: 'power3.out' })
    const yTo = gsap.quickTo(rootRef, 'y', { duration: 0.22, ease: 'power3.out' })

    const onMove = (e: PointerEvent) => {
      xTo(e.clientX)
      yTo(e.clientY)

      const target = e.target as HTMLElement | null
      if (!target) {
        setCursorType('default')
        setInverted(false)
        return
      }
      setInverted(Boolean(target.closest('[data-cursor-invert]')))
      if (target.closest('a, button, [role="button"]')) {
        setCursorType('pointer')
      } else if (target.closest('input, textarea, [contenteditable="true"]')) {
        setCursorType('text')
      } else {
        setCursorType('default')
      }
    }

    const onDown = () => setPressed(true)
    const onUp = () => setPressed(false)
    const onLeave = () => setCursorType('hidden')

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    onCleanup(() => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointerleave', onLeave)
    })
  })

  const innerScale = () => {
    const md = pressed() ? 1 : 0
    if (cursorType() === 'pointer') return 0.65 * (1 - md) + 0.6 * md
    if (cursorType() === 'text') return 1.2 * (1 - md) + 1 * md
    return 1 * (1 - md) + 0.9 * md
  }

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      class="fixed top-0 left-0 z-[9999] pointer-events-none flex items-center justify-center will-change-transform"
      style={{
        display: enabled() ? 'flex' : 'none',
        opacity: cursorType() === 'hidden' ? 0 : 1,
        transition: 'opacity 0.4s cubic-bezier(0.455, 0.03, 0.515, 0.955)',
      }}
    >
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[28px] h-[28px]">
        <div
          class="w-[28px] h-[28px] rounded-full"
          style={{
            'background-color': inverted() ? '#ffffff' : 'var(--campaign-accent)',
            filter: inverted() ? 'blur(2px)' : 'blur(3px)',
            transform: `scale(${innerScale()})`,
            transition:
              'transform 0.3s cubic-bezier(0.455, 0.03, 0.515, 0.955), background-color 0.22s ease, filter 0.22s ease',
          }}
        />
      </div>
    </div>
  )
}
