import Navbar from './components/Navbar'
import { destinations } from './data/destinations'
import DestinationScene from './sections/DestinationScene'
import Hero from './sections/Hero'

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        {destinations.map(destination => (
          <DestinationScene key={destination.id} destination={destination} />
        ))}
        <div className="guide" id="intro" tabIndex={-1}>
          <section aria-labelledby="welcome">
            <p><span lang="si">ආයුබෝවන්</span> · Ayubowan · Welcome to Sri Lanka</p>
            <h2 id="welcome">From the tea hills to the tide</h2>
            <p>Catch the morning train to Ella, walk through the cave temples of Dambulla or watch the fishing boats come home in Mirissa.</p>
            <p>Search for a beach, temple or country to discover places in Sri Lanka and beyond. You can also try a city like Kandy or Toronto.</p>
          </section>

          <section id="recommendations" aria-labelledby="results-heading" hidden>
            <h2 id="results-heading">Travel recommendations</h2>
            <p id="search-status" role="status"></p>
            <div id="results"></div>
          </section>

          <section>
            <h2>Three ways to see the island</h2>
            <details>
              <summary>South coast · Mirissa</summary>
              <p>Start with a barefoot walk along the bay. Stay for sunset when the palms cast long shadows across the sand.</p>
            </details>
            <details>
              <summary>Cultural Triangle · Dambulla</summary>
              <p>Look up inside the cave temples. Painted figures follow the curves of the rock overhead.</p>
            </details>
            <details>
              <summary>Hill country · Ella</summary>
              <p>Follow the hillside paths to a viewpoint above Nine Arch Bridge and watch the train round the bend.</p>
            </details>
          </section>
        </div>
      </main>
      <footer>
        <p>Developed by <a href="https://github.com/Prabuddha-B">Prabuddha Bandara (@Prabuddha-B)</a></p>
      </footer>
    </>
  )
}
