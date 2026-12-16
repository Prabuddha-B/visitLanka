export default function App() {
  return (
    <>
      <header>
        <nav aria-label="Main">
          <strong>visitLanka</strong>
          <a href="index.html" aria-current="page">Home</a>
          <a href="about.html">About Us</a>
          <a href="contact.html">Contact Us</a>
          <form role="search" action="index.html">
            <label htmlFor="query">Find a destination</label>
            <input type="search" id="query" name="q" placeholder="Beach, temple, country or city" size="30" required />
            <button type="submit" disabled>Search</button>
            <button type="reset">Clear</button>
          </form>
        </nav>
      </header>
      <main className="block">
        <section aria-labelledby="welcome">
          <p><span lang="si">ආයුබෝවන්</span> · Ayubowan · Welcome to Sri Lanka</p>
          <h1 id="welcome">From the tea hills to the tide</h1>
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
      </main>
      <footer>
        <p>Developed by <a href="https://github.com/Prabuddha-B">Prabuddha Bandara (@Prabuddha-B)</a></p>
      </footer>
    </>
  )
}
