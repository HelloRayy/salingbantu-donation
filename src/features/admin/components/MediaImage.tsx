import { createEffect, createSignal } from 'solid-js'
import { resolveMediaUrl } from '../services/localMediaStore'

export interface MediaImageProps {
  src: string | null | undefined
  alt: string
  class?: string
  fallback?: string
}

export function MediaImage(props: MediaImageProps) {
  const [resolved, setResolved] = createSignal<string>(props.fallback ?? '/assets/powa/hero.jpeg')

  createEffect(() => {
    const raw = props.src
    let cancelled = false

    if (!raw) {
      setResolved(props.fallback ?? '/assets/powa/hero.jpeg')
      return
    }

    if (!raw.startsWith('idb://')) {
      setResolved(raw)
      return
    }

    void resolveMediaUrl(raw).then((url) => {
      if (!cancelled) {
        setResolved(url || props.fallback || '/assets/powa/hero.jpeg')
      }
    })

    return () => {
      cancelled = true
    }
  })

  return <img src={resolved()} alt={props.alt} class={props.class} />
}
