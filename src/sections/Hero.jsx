import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { sigiriya } from '../data/destinations'
import DestinationScene from './DestinationScene'

// Earlier hero implementation. The current homepage renders the layered Sigiriya scene in IslandJourney.jsx.
export default function Hero({ enhanced }) {
  const hero = useRef(null)

  useLayoutEffect(() => {
    if (enhanced) return
    const context = gsap.context(() => {
      const media = gsap.matchMedia()
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const zoom = gsap.timeline()
          .from('.landscape', { scale: 1.04, duration: 5, ease: 'power2.out' })
          .to('.landscape', {
            scale: 1.045, duration: 25, ease: 'sine.inOut', repeat: -1, yoyo: true,
          })
        gsap.timeline({ defaults: { opacity: 0, duration: 0.85, ease: 'power2.out' } })
          .from('.greeting', { y: 12 }, 0.12)
          .from('h1', { y: 28 }, 0.24)
          .from('.tagline', { y: 14 }, 0.46)
          .from('.indicators', {}, 0.7)

        const visibility = new IntersectionObserver(([entry]) => zoom.paused(!entry.isIntersecting))
        visibility.observe(hero.current)
        return () => visibility.disconnect()
      }, hero)
      return () => media.revert()
    }, hero)
    return () => context.revert()
  }, [enhanced])

  return <DestinationScene enhanced={enhanced} ref={hero} destination={sigiriya} />
}
