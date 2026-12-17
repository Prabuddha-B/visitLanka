import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function createSmoothScroll() {
  const lenis = new Lenis({ autoRaf: false, lerp: 0.14 })
  // Use one animation clock. GSAP supplies seconds and Lenis expects milliseconds.
  const tick = seconds => lenis.raf(seconds * 1000)
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(tick)

  return {
    lenis,
    destroy() {
      gsap.ticker.remove(tick)
      lenis.off('scroll', ScrollTrigger.update)
      lenis.destroy()
    },
  }
}
