import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createSmoothScroll } from './smoothScroll'
import { createJourneyTimeline } from './journeyTimeline'

gsap.registerPlugin(ScrollTrigger)

// The browser may restore scroll before React has created the pin spacer.
const reloadKey = 'visitLanka:journey'

function savePosition() {
  try {
    sessionStorage.setItem(reloadKey, JSON.stringify({ url: location.href, y: window.scrollY }))
  } catch {
    // Storage is optional in private browsing.
  }
}

function readPosition() {
  if (performance.getEntriesByType('navigation')[0]?.type !== 'reload') return null
  try {
    const saved = JSON.parse(sessionStorage.getItem(reloadKey))
    return saved?.url === location.href ? saved.y : null
  } catch {
    return null
  }
}

export default function useJourneyAnimation(ref, enhanced, setActive) {
  const resume = useRef(null)

  useLayoutEffect(() => {
    const viewport = ref.current
    const scenes = [...viewport.querySelectorAll('.hero')]
    const intro = document.getElementById('intro')
    const previous = resume.current
    const initial = previous ?? location.hash.slice(1)

    if (!enhanced) {
      const target = document.getElementById(initial)
      if (target) target.scrollIntoView({ behavior: 'instant' })
      return () => {
        const visible = [...scenes, intro].find(item =>
          item.getBoundingClientRect().bottom > window.innerHeight / 2)
        resume.current = visible?.id ?? 'intro'
      }
    }

    viewport.classList.add('pinned')
    const { lenis, destroy } = createSmoothScroll()
    let disposed = false
    let timeline
    const context = gsap.context(() => {
      timeline = createJourneyTimeline(viewport, scenes, setActive)
    }, viewport)
    const trigger = timeline.scrollTrigger

    // Keep the last decoded layer visible on a slow connection or a failed request.
    for (const scene of scenes.slice(1)) {
      const image = scene.querySelector('img')
      image.decode().then(() => {
        if (!disposed) scene.classList.add('decoded')
      }).catch(() => {
        if (!disposed && image.complete && !image.naturalWidth) image.hidden = true
      })
    }

    function refresh() {
      if (disposed) return
      trigger.refresh()
      lenis.resize()
    }
    refresh()
    document.fonts.ready.then(refresh)

    // Pinned scenes share one screen position. Convert each timeline label into a scroll offset for deep links.
    function position(id) {
      if (id === 'intro') return intro.getBoundingClientRect().top + window.scrollY
      const time = timeline.labels[id]
      if (typeof time !== 'number') return null
      return trigger.start + (trigger.end - trigger.start) * time / timeline.duration()
    }

    // Intercept ordinary clicks only so modified clicks can still open a destination in another tab.
    function navigate(event) {
      const link = event.target.closest('a.explore, a.skip-link')
      if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const target = position(link.hash.slice(1))
      if (target === null) return
      event.preventDefault()
      if (location.hash !== link.hash) history.pushState(null, '', link.hash)
      if (link.hash === '#intro') intro.focus({ preventScroll: true })
      lenis.scrollTo(target, { duration: 1.1 })
    }

    function restore() {
      const target = position(location.hash.slice(1) || 'sigiriya')
      if (target !== null) lenis.scrollTo(target, { immediate: true })
    }

    const target = (previous === null ? readPosition() : null) ?? position(initial)
    if (target !== null) lenis.scrollTo(target, { immediate: true })
    window.addEventListener('pagehide', savePosition)
    document.addEventListener('click', navigate)
    window.addEventListener('hashchange', restore)

    return () => {
      disposed = true
      resume.current = trigger.progress === 1 && window.scrollY > trigger.end + innerHeight / 2
        ? 'intro' : scenes.find(scene => !scene.inert)?.id
      document.removeEventListener('click', navigate)
      window.removeEventListener('pagehide', savePosition)
      window.removeEventListener('hashchange', restore)
      context.revert()
      viewport.classList.remove('pinned')
      destroy()
      scenes.forEach(scene => {
        scene.inert = false
        scene.classList.remove('decoded')
      })
    }
  }, [ref, enhanced, setActive])
}
