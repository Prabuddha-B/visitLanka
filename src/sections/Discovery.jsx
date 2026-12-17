import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'

// Names double as search queries. Images come from public/images/recommendations.
const categories = [
  { name: 'Beaches', image: 'mirissa', position: '50% 63%' },
  { name: 'Temples', image: 'temple-of-the-tooth', position: '68% 50%' },
  { name: 'Countries', image: 'sydney', position: '58% 50%' },
]

export default function Discovery({ onExplore }) {
  const cards = useRef(null)

  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(cards.current.children, {
        scrollTrigger: { trigger: cards.current, start: 'top 94%', once: true },
        opacity: 0, y: 18, duration: 0.65, stagger: 0.1, ease: 'power2.out',
        clearProps: 'transform,opacity',
      })
    })
    return () => media.revert()
  }, [])

  return (
    <section className="discovery" id="intro" tabIndex={-1} aria-labelledby="welcome">
      <p className="results-label">Explore the island</p>
      <div className="discovery-intro">
        <h2 id="welcome">From the tea hills <em>to the tide.</em></h2>
        <p>Follow the railway into Ella’s tea country, step inside a temple in Kandy or
          watch the tide turn at Mirissa. VisitLanka helps you choose your next stop
          in Sri Lanka and beyond, with local tips for each destination.</p>
      </div>
      <div className="discovery-cards" ref={cards}>
        {categories.map(({ name, image, position }) => (
          <button key={name} type="button" value={name} onClick={onExplore}
            aria-controls="recommendations" className="category-card">
            <img src={import.meta.env.BASE_URL + 'images/recommendations/' + image + '.webp'}
              alt="" loading="lazy" style={{ objectPosition: position }} />
            <span>{name}</span>
            <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M5 27 27 5M6 5h21v21" />
            </svg>
          </button>
        ))}
      </div>
    </section>
  )
}
