import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { chapters } from '../data/about'

export default function AboutJourney() {
  const [index, setIndex] = useState(0)
  const previous = useRef(0)
  const timeline = useRef(null)
  const count = chapters.length

  useLayoutEffect(() => {
    const last = previous.current
    previous.current = index
    if (last === index) return

    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const photos = timeline.current.querySelectorAll('img')
      const stories = timeline.current.querySelectorAll('[role="tabpanel"]')
      gsap.timeline({ defaults: { ease: 'power2.out' } })
        .fromTo(photos[last], { opacity: 1 }, { opacity: 0, duration: 0.7, ease: 'power2.in' }, 0)
        .fromTo(photos[index], { opacity: 0 }, { opacity: 1, duration: 0.65 }, 0)
        .fromTo(photos[index], { scale: 1.045 }, { scale: 1, duration: 1 }, 0)
        .fromTo(stories[last], { opacity: 1 }, { opacity: 0, duration: 0.25 }, 0)
        .fromTo(stories[index], { opacity: 0, y: 9 }, { opacity: 1, y: 0, duration: 0.5 }, 0.17)
    })
    return () => media.revert()
  }, [index])

  // Only the selected year is in the Tab order. Arrow keys move both selection and focus.
  function selectWithKeyboard(event) {
    const targets = {
      ArrowLeft: (index + count - 1) % count,
      ArrowRight: (index + 1) % count,
      Home: 0,
      End: count - 1,
    }
    const next = targets[event.key]
    if (next === undefined) return
    event.preventDefault()
    setIndex(next)
    event.currentTarget.querySelectorAll('button')[next].focus()
  }

  return (
    <section className="about-journey" ref={timeline} aria-labelledby="journey-title">
      <div className="about-width about-section">
        <h2 id="journey-title">Featured <em>destinations</em></h2>
        <div className="year-selector" role="tablist" aria-label="Destination chapters"
          style={{ '--progress': index / (count - 1) }} onKeyDown={selectWithKeyboard}>
          {chapters.map(([year], i) => (
            <button key={year} id={'year-' + year} role="tab" aria-selected={index === i}
              tabIndex={index === i ? 0 : -1} aria-controls={'story-' + year} onClick={() => setIndex(i)}>
              {year}
            </button>
          ))}
        </div>
        <div className="journey-layout">
          <div className="year-stories">
            {chapters.map(([year, title, story], i) => (
              <div key={year} role="tabpanel" id={'story-' + year} aria-labelledby={'year-' + year}
                aria-hidden={index !== i} tabIndex={index === i ? 0 : -1}>
                <span className="chapter-number">{year}</span>
                <h3>{title}</h3>
                <p>{story}</p>
              </div>
            ))}
          </div>
          <div className="year-photos">
            {chapters.map(([year, , , image, alt], i) => (
              <img key={year} src={import.meta.env.BASE_URL + 'images/' + image}
                alt={alt} aria-hidden={index !== i} loading="lazy" />
            ))}
          </div>
          <div className="year-controls">
            {[-1, 1].map(step => (
              <button key={step} aria-label={step === 1 ? 'Next chapter' : 'Previous chapter'}
                onClick={() => setIndex((index + step + count) % count)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M2 12h19m-8-8 8 8-8 8" />
                </svg>
              </button>
            ))}
            <span className="sr-only" aria-live="polite">{chapters[index][0]} · {chapters[index][1]}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
