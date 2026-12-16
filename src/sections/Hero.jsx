import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import Navbar from '../components/Navbar'
import JourneyProgress from '../components/JourneyProgress'
import ScrollIndicator from '../components/ScrollIndicator'

export default function Hero() {
  const hero = useRef(null)

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const media = gsap.matchMedia()
      media.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.timeline()
          .from('.landscape', { scale: 1.04, duration: 5, ease: 'power2.out' })
          .to('.landscape', {
            scale: 1.045, duration: 25, ease: 'sine.inOut', repeat: -1, yoyo: true,
          })
        gsap.timeline({ defaults: { opacity: 0, duration: 0.85, ease: 'power2.out' } })
          .from('.site-header', {}, 0)
          .from('.greeting', { y: 12 }, 0.12)
          .from('h1', { y: 28 }, 0.24)
          .from('.tagline', { y: 14 }, 0.46)
          .from('.indicators', {}, 0.7)
      }, hero)
      return () => media.revert()
    }, hero)
    return () => context.revert()
  }, [])

  return (
    <section ref={hero} className="hero relative isolate grid" aria-labelledby="title">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <img className="landscape size-full object-cover" alt="Sigiriya Rock rising above the forest at sunrise"
          src={import.meta.env.BASE_URL + 'images/sigiriya.webp'} fetchPriority="high" />
        <div className="shade absolute inset-0" />
      </div>
      <Navbar />
      <div className="hero-copy">
        <p className="greeting flex items-center">
          <span lang="si">ආයුබෝවන්</span> / <span>AYUBOWAN</span>
        </p>
        <h1 id="title">Sri Lanka.</h1>
        <p className="tagline italic">An island, a thousand stories.</p>
      </div>
      <div className="indicators flex items-center justify-between">
        <ScrollIndicator />
        <JourneyProgress current={1} />
      </div>
    </section>
  )
}
