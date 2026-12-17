import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import RecommendationCard, { TimeContext } from '../components/RecommendationCard'

// One timer for the entire list. Only the clocks consume the changing value.
function LocalClocks({ children }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setTimeout(() => setNow(new Date()), 60000 - Date.now() % 60000)
    return () => clearTimeout(timer)
  }, [now])
  return <TimeContext.Provider value={now}>{children}</TimeContext.Provider>
}

function editorialTitle(results) {
  if (!results.length) return <>Travel <em>recommendations</em></>
  if (results.every(place => place.category === 'beach')) return <>Along the <em>coast</em></>
  if (results.every(place => place.category === 'temple')) return <>Temples &amp; <em>sacred sites</em></>
  if (results.every(place => place.country === results[0].country)) {
    return <>Discover <em>{results[0].country}</em></>
  }
  return <>Across <em>borders</em></>
}

// Show one city per country before displaying the remaining cities.
function displayOrder(results) {
  if (!results.every(place => place.category === 'city')) return results
  const first = new Map()
  const remaining = []
  for (const place of results) {
    if (first.has(place.country)) remaining.push(place)
    else first.set(place.country, place)
  }
  return [...first.values(), ...remaining]
}

function message({ status, results, query }) {
  if (status === 'idle') return ''
  if (status === 'loading') return 'Loading destinations…'
  if (status === 'empty') return 'Enter a destination or try “beaches”, “temples” or “countries”.'
  if (status === 'error') return 'We couldn’t load destinations. Check your connection and search again.'
  if (!results.length) return `No matches for “${query}”. Try a city, country, beach or temple.`
  const countries = new Set(results.map(place => place.country))
  if (countries.size > 1 && results.every(place => place.category === 'city')) {
    return `${results.length} cities across ${countries.size} countries`
  }
  return `${results.length} ${results.length === 1 ? 'place' : 'places'} for “${query}”`
}

export default function Recommendations({ search, returnTo }) {
  const section = useRef(null)
  const heading = useRef(null)
  const visible = search.status !== 'idle'

  // Focus the result summary for keyboard users. Clear restores the original scroll position.
  useLayoutEffect(() => {
    if (visible) {
      heading.current.focus({ preventScroll: true })
      section.current.scrollIntoView({ behavior: 'instant' })
    } else if (returnTo.current !== null) {
      window.scrollTo({ top: returnTo.current, behavior: 'instant' })
      returnTo.current = null
    }
  }, [search, visible, returnTo])

  useLayoutEffect(() => {
    if (!search.results.length) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(section.current.querySelectorAll('.recommendation'), {
        y: 16, opacity: 0, duration: 0.5, stagger: 0.07, ease: 'power2.out',
        clearProps: 'transform,opacity',
      })
    })
    return () => media.revert()
  }, [search])

  return (
    <section id="recommendations" ref={section} hidden={!visible} aria-labelledby="results-heading">
      <div className="results-intro">
        <div>
          <p className="results-label">Travel recommendations</p>
          <h2 id="results-heading" ref={heading} tabIndex={-1} aria-describedby="search-status">
            {editorialTitle(search.results)}
          </h2>
        </div>
        <p id="search-status" role="status">{message(search)}</p>
      </div>
      <div id="results">
        {search.results.length > 0 && (
          <LocalClocks>
            {displayOrder(search.results).map(place => <RecommendationCard key={place.id} place={place} />)}
          </LocalClocks>
        )}
      </div>
    </section>
  )
}
