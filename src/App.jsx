import Navbar from './components/Navbar'
import Footer from './components/Footer'
import IslandJourney from './sections/IslandJourney'
import Discovery from './sections/Discovery'
import Recommendations from './sections/Recommendations'
import { useDiscovery } from './travel/useDiscovery'

export default function App() {
  const explorer = useDiscovery()
  const { state, submit, clear, searchButton } = explorer
  return (
    <>
      <a href="#intro" className="skip-link">
        Skip to introduction
      </a>
      <Navbar
        searchButton={searchButton}
        onSearch={submit}
        onClear={clear}
        query={state?.query ?? ''}
        exploring={!!state}
      />
      <main>
        <IslandJourney />
        <Recommendations {...explorer} />
        <Discovery
          onExplore={(event) =>
            submit(event.currentTarget.value, event.currentTarget)
          }
        />
      </main>
      <Footer />
    </>
  )
}
