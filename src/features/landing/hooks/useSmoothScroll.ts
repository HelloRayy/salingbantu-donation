import { onCleanup, onMount } from 'solid-js'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function useSmoothScroll() {
  onMount(() => {
    const lenis = new Lenis({
      duration: 0.75,
      wheelMultiplier: 1.35,
      touchMultiplier: 1.6,
      smoothWheel: true,
    })

    lenis.on('scroll', ScrollTrigger.update)

    const ticker = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(ticker)
    gsap.ticker.lagSmoothing(0)

    onCleanup(() => {
      gsap.ticker.remove(ticker)
      lenis.destroy()
    })
  })
}
