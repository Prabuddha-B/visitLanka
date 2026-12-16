import { gsap } from 'gsap'

const transitions = [0.20, 0.45, 0.70]
const duration = 0.07
const midpoint = duration / 2

export function createJourneyTimeline(viewport, scenes, setActive) {
  const pictures = scenes.map(scene => scene.querySelector('.landscape'))
  const layers = scenes.map(scene => scene.querySelector('.scenery'))
  const copy = scenes.map(scene => scene.querySelector('.hero-copy').children)
  let current = -1
  let height = window.innerHeight
  let lastProgress = 0

  function updateChapter(progress) {
    const index = transitions.filter(start => progress >= start + midpoint).length
    if (index === current) return
    current = index
    scenes.forEach((scene, i) => { scene.inert = i !== index })
    setActive(index)
  }

  // Entrance uses the wrappers. The scrubbed animation owns their children.
  if (window.scrollY === 0 && !location.hash) {
    gsap.from(layers[0], { scale: 1.04, duration: 5, ease: 'power2.out' })
    gsap.timeline({ defaults: { opacity: 0, duration: 0.85, ease: 'power2.out' } })
      .from('.greeting-inner', { y: 12 }, 0.12)
      .from('h1 span', { y: 28 }, 0.24)
      .from('h1 + .tagline span', { y: 14 }, 0.46)
    gsap.from(viewport.querySelector('.indicators'), { opacity: 0, duration: 0.85, delay: 0.7 })
  }

  const timeline = gsap.timeline({
    defaults: { ease: 'sine.inOut' },
    scrollTrigger: {
      trigger: viewport,
      start: 'top top',
      end: () => '+=' + window.innerHeight * 4,
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate(self) {
        if (window.innerHeight === height) lastProgress = self.progress
        updateChapter(self.progress)
      },
      onRefresh(self) {
        if (height !== window.innerHeight && lastProgress > 0 && lastProgress < 1) {
          window.scrollTo(0, self.start + lastProgress * (self.end - self.start))
        }
        height = window.innerHeight
      },
    },
  })

  // A one-unit track keeps all positions normalised, including the final hold.
  timeline.to({}, { duration: 1 }, 0).addLabel(scenes[0].id, 0)
  transitions.forEach((start, i) => {
    const next = i + 1
    const end = start + duration
    const holdStart = i === 0 ? 0 : transitions[i - 1] + duration
    timeline
      .addLabel(scenes[next].id, end)
      .fromTo(pictures[i], { scale: 1, yPercent: 0 },
        { scale: 1.065, yPercent: -2, duration: end - holdStart, immediateRender: false }, holdStart)
      // The previous photograph stays opaque beneath the incoming layer.
      .fromTo(layers[next], { opacity: 0 }, { opacity: 1, duration }, start)
      .fromTo(pictures[next], { scale: 1.07, yPercent: 2 },
        { scale: 1, yPercent: 0, duration }, start)
      .to(copy[i], { opacity: 0, y: -36, duration: 0.025, stagger: 0.004 }, start)
      .fromTo(copy[next], { opacity: 0, y: 42 },
        { opacity: 1, y: 0, duration: 0.027, stagger: 0.004 }, start + midpoint)
  })
  timeline.addLabel('complete', 0.95)
  updateChapter(timeline.scrollTrigger.progress)
  return timeline
}
