import { useRef } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import IslandJourney from './sections/IslandJourney'
import Discovery from './sections/Discovery'
import Recommendations from './sections/Recommendations'
import useRecommendations from './hooks/useRecommendations'

export default function App() {
  const { search, submit, clear } = useRecommendations()
  const input = useRef(null)
  const categoryButton = useRef(null)
  const returnTo = useRef(null)

  function startSearch(query) {
    // Capture the position before results inserted above the cards shift the page.
    returnTo.current ??= window.scrollY
    submit(query)
  }

  // Discovery cards and the navbar share one search. Reflect the card selection in the visible input.
  function explore(event) {
    categoryButton.current = event.currentTarget
    input.current.value = event.currentTarget.value
    startSearch(input.current.value)
  }

  function clearSearch() {
    clear()
    categoryButton.current?.focus({ preventScroll: true })
    categoryButton.current = null
  }

  return (
    <>
      <a href="#intro" className="skip-link">Skip to introduction</a>
      <Navbar inputRef={input} onSearch={startSearch} onClear={clearSearch} />
      <main>
        <IslandJourney />
        <Recommendations search={search} returnTo={returnTo} />
        <Discovery onExplore={explore} />
      </main>
      <Footer />
    </>
  )
}
