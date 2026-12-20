import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DiscoveryControls } from '../travel/DiscoveryControls'
import { X } from 'lucide-react'
import { gsap } from 'gsap'
import RecommendationCard, {
  TimeContext,
} from '../components/RecommendationCard'

// One timer for the entire list. Only the clocks consume the changing value.
function LocalClocks({ children }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setTimeout(
      () => setNow(new Date()),
      60000 - (Date.now() % 60000),
    )
    return () => clearTimeout(timer)
  }, [now])
  return <TimeContext.Provider value={now}>{children}</TimeContext.Provider>
}

function editorialTitle(results) {
  if (!results.length)
    return (
      <>
        Travel <em>recommendations</em>
      </>
    )
  if (results.every((place) => place.category === 'beach'))
    return (
      <>
        Along the <em>coast</em>
      </>
    )
  if (results.every((place) => place.category === 'temple'))
    return (
      <>
        Temples &amp; <em>sacred sites</em>
      </>
    )
  if (results.every((place) => place.country === results[0].country)) {
    return (
      <>
        Discover <em>{results[0].country}</em>
      </>
    )
  }
  return (
    <>
      Across <em>borders</em>
    </>
  )
}

export default function Recommendations({
  state,
  results,
  update,
  clear,
  revision,
  returnTo,
}) {
  const section = useRef(null)
  const heading = useRef(null)
  const visible = !!state

  useLayoutEffect(() => {
    if (!visible) {
      if (returnTo.current !== null) {
        window.scrollTo({ top: returnTo.current, behavior: 'instant' })
        returnTo.current = null
      }
      return
    }
    heading.current.focus({ preventScroll: true })
    const reveal = () =>
      section.current?.scrollIntoView({ behavior: 'instant' })
    reveal()
    const frame = requestAnimationFrame(reveal)
    return () => cancelAnimationFrame(frame)
  }, [revision, visible, returnTo])

  useLayoutEffect(() => {
    if (!results.length) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(section.current.querySelectorAll('.recommendation'), {
        y: 10,
        opacity: 0.4,
        duration: 0.32,
        stagger: 0.018,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      })
    })
    return () => media.revert()
  }, [results])

  return (
    <section
      id="recommendations"
      ref={section}
      hidden={!visible}
      aria-labelledby="results-heading"
    >
      {state && (
        <>
          <div className="results-intro">
            <div>
              <p className="results-label">Destination explorer</p>
              <h2
                id="results-heading"
                ref={heading}
                tabIndex={-1}
                aria-describedby="search-status"
              >
                {state.query === null ? (
                  <>
                    Explore <em>destinations</em>
                  </>
                ) : (
                  editorialTitle(results)
                )}
              </h2>
            </div>
            <button
              className="closeExplore"
              onClick={clear}
              aria-label="Close explorer"
            >
              <X />
              Close
            </button>
          </div>
          <DiscoveryControls
            key={revision}
            state={state}
            update={update}
            count={results.length}
          />
          <div id="results" data-view={state.view}>
            <LocalClocks>
              {results.map((place) => (
                <RecommendationCard key={place.id} place={place} />
              ))}
            </LocalClocks>
          </div>
        </>
      )}
    </section>
  )
}
