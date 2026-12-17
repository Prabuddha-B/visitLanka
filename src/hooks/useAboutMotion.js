import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function useAboutMotion(page) {
  useLayoutEffect(() => {
    // Scope the animations to this page so reverting the media context restores its static layout.
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.headline-mask > *', {
        yPercent: 105, duration: 1, stagger: 0.14, ease: 'power3.out',
      })
      gsap.from('.about-hero .results-label, .hero-base', {
        opacity: 0, duration: 0.8, stagger: 0.45,
      })
      gsap.to('.about-hero img', {
        yPercent: 12, ease: 'none',
        scrollTrigger: { trigger: '.about-hero', start: 'top top', end: 'bottom top', scrub: true },
      })

      for (const [selector, distance] of [['.story-main img', 4], ['.story-inset img', 8]]) {
        gsap.fromTo(selector, { yPercent: -distance }, {
          yPercent: distance, ease: 'none',
          scrollTrigger: { trigger: '#story', start: 'top bottom', end: 'bottom top', scrub: true },
        })
      }

      page.current.querySelectorAll('.about-section, .office-panel').forEach(section => {
        gsap.from(section, {
          opacity: 0, y: 20, duration: 0.75, ease: 'power2.out',
          clearProps: 'opacity,transform',
          scrollTrigger: { trigger: section, start: 'top 97%', once: true },
        })
      })
    }, page)

    // Disclosure panels change the positions of later sections.
    let refreshTimer
    const observer = new ResizeObserver(() => {
      clearTimeout(refreshTimer)
      refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 120)
    })
    observer.observe(page.current)
    return () => {
      observer.disconnect()
      clearTimeout(refreshTimer)
      media.revert()
    }
  }, [page])
}
