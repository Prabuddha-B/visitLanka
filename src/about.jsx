import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import IslandJournal, { PrabuddhaLinkedIn } from './components/IslandJournal'
import AboutJourney from './sections/AboutJourney'
import useAboutMotion from './hooks/useAboutMotion'
import { guidance, team } from './data/about'
import './styles/main.css'
import './styles/about.css'

const images = import.meta.env.BASE_URL + 'images/'

function Pin() {
  return (
    <svg width="20" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

function AboutHero() {
  return (
    <div className="about-hero">
      <img src={images + 'ella.webp'} fetchPriority="high"
        alt="Nine Arch Bridge curving through sunlit tea terraces near Ella" />
      <div className="about-width">
        <p className="results-label">About VisitLanka</p>
        <h1>
          <span className="headline-mask"><span>Rooted in </span></span>
          <span className="headline-mask"><em>Sri Lanka.</em></span>
        </h1>
      </div>
      <div className="hero-base about-width">
        <a href="#story" className="round-arrow" aria-label="Scroll to our story">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M12 2v19m-8-8 8 8 8-8" />
          </svg>
        </a>
        <span><Pin />Nine Arch Bridge · Ella</span>
      </div>
    </div>
  )
}

function Story() {
  return (
    <section className="about-width about-section about-split" id="story" tabIndex={-1}>
      <div>
        <h2>Our <em>story</em></h2>
        <p className="story-lead">It started with a question on the train out of Kandy. Where would you get off if you had a day to spare?</p>
        <p>VisitLanka is a travel guide built in Sri Lanka. We bring local knowledge, photography and practical advice together to help you choose where to go and how to spend your time there.</p>
        <p>We value accuracy, curiosity and respect for the people who call these places home. We recommend local guides, explain temple etiquette and encourage visitors to give wildlife space and leave trails as they found them.</p>
      </div>
      <figure className="story-photos">
        <div className="story-main">
          <img loading="lazy" src={images + 'mirissa.webp'} alt="Turquoise water swirling around boulders off Mirissa Beach" />
        </div>
        <div className="story-inset">
          <img loading="lazy" src={images + 'recommendations/mirissa.webp'} alt="Coconut palms above the ocean at Mirissa" />
        </div>
        <figcaption>Mirissa · Southern Province <span>5°57′ N &nbsp; 80°28′ E</span></figcaption>
      </figure>
    </section>
  )
}

function Monogram({ initials }) {
  return (
    <div className="profile-art" aria-hidden="true">
      <svg className="contours" viewBox="0 0 400 160" fill="none" stroke="currentColor">
        {Array.from({ length: 24 }, (_, i) => (
          <path key={i} transform={`translate(${i * 3} ${i * 8 - 115})`}
            d="M-120 35C5 140 54 -60 131 39S234 170 284 73 361 40 429 -15" />
        ))}
      </svg>
      <div className="monogram">
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor">
          <circle cx="50" cy="50" r="43" />
          <circle cx="50" cy="50" r="48" strokeDasharray="1 4" />
          <path d="m50 2 4 5-4 5-4-5Z" fill="currentColor" />
        </svg>
        {initials}
      </div>
    </div>
  )
}

function Team() {
  return (
    <section className="about-width about-section">
      <h2>Meet the <em>team</em></h2>
      <div className="team">
        {team.map(person => (
          <article key={person.name}>
            <Monogram initials={person.initials} />
            <div className="profile-copy">
              <h3>{person.name}</h3>
              <p className="team-role">{person.role}</p>
              <p>{person.bio}</p>
              <details>
                <summary>More about {person.name.split(' ')[0]}</summary>
                <p>{person.detail}</p>
              </details>
              {person.github && (
                <div className="profile-links">
                  <a href={person.github} aria-label="Prabuddha Bandara on GitHub">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 1a11 11 0 0 0-3.5 21.4c.6.1.8-.2.8-.6v-2c-3.4.7-4.1-1.5-4.1-1.5-.5-1.3-1.3-1.6-1.3-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.6.9.1-.7.4-1.2.7-1.5-2.7-.3-5.5-1.3-5.5-6A4.7 4.7 0 0 1 5.8 7c-.1-.3-.6-1.6.1-3.3 0 0 1-.3 3.4 1.3a12 12 0 0 1 5.5 0c2.3-1.6 3.3-1.3 3.3-1.3.7 1.7.2 3 .1 3.3a4.7 4.7 0 0 1 1.3 3.5c0 4.7-2.8 5.7-5.5 6 .5.4.8 1.1.8 2.2v3.1c0 .4.2.7.8.6A11 11 0 0 0 12 1Z" />
                    </svg>
                    GitHub
                  </a>
                  <PrabuddhaLinkedIn />
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

// One index controls both the visible answer and the accessibility state of its accordion button.
function Contributors() {
  const [open, setOpen] = useState(0)
  return (
    <section className="about-width about-section about-split contributors">
      <div>
        <h2>Guidance for <em>contributors</em></h2>
        <p>From your first conversation with a local guide to the final photo credit, follow these five steps before we publish your story.</p>
      </div>
      <div>
        {guidance.map(([title, detail], i) => (
          <div key={title} className="guideline">
            <h3>
              <button aria-expanded={open === i} aria-controls={'guide-' + i}
                onClick={() => setOpen(open === i ? null : i)}>
                <span>0{i + 1}</span>{title}<i aria-hidden="true" />
              </button>
            </h3>
            <div className="guide-answer" id={'guide-' + i} aria-hidden={open !== i}>
              <p><span>{detail}</span></p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

const kandyTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit',
})

// The address is illustrative. The map and external link point to central Kandy.
function Office() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = setTimeout(() => setNow(new Date()), 60000 - Date.now() % 60000)
    return () => clearTimeout(tick)
  }, [now])

  return (
    <section className="office">
      <div className="office-panel">
        <div className="office-time"><Pin />Kandy · <time dateTime={now.toISOString()}>{kandyTime.format(now)} local time</time></div>
        <h2>Our <em>office</em></h2>
        <address>12 Lake Lane, Kandy, Sri Lanka</address>
        <p>This is a sample address. The map shows central Kandy.</p>
        <a href="https://www.openstreetmap.org/#map=14/7.2906/80.6337">Open in Maps <span aria-hidden="true">↗</span></a>
      </div>
      <iframe title="Map of central Kandy, Sri Lanka" loading="lazy"
        src="https://www.openstreetmap.org/export/embed.html?bbox=80.6137,7.2786,80.6537,7.3026&amp;layer=mapnik" />
    </section>
  )
}

function About() {
  const page = useRef(null)
  useAboutMotion(page)
  return (
    <>
      <a href="#story" className="skip-link">Skip to our story</a>
      <Navbar about />
      <main className="about" ref={page}>
        <AboutHero />
        <Story />
        <IslandJournal />
        <AboutJourney />
        <Team />
        <Contributors />
        <Office />
        <details className="about-width photo-credit">
          <summary>Photography acknowledgement</summary>
          <p>Ella &middot; <a href="https://commons.wikimedia.org/wiki/File:Nine_Arches_Bridge.jpg">Nine Arches Bridge</a> by
            Surangi Kasturirathne, licensed under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
            Converted to WebP with responsive cropping and colour grading on the homepage.</p>
        </details>
      </main>
      <Footer />
    </>
  )
}

createRoot(document.getElementById('root')).render(<About />)
