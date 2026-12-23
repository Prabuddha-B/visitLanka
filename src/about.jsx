import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ArrowRight, ArrowUpRight, CodeXml } from 'lucide-react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import IslandJournal, { PrabuddhaLinkedIn } from './components/IslandJournal'
import AboutJourney from './sections/AboutJourney'
import useAboutMotion from './hooks/useAboutMotion'
import { guidance, features } from './data/about'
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
        <p className="story-lead">Where would you go if you had a day to spare in Sri Lanka?</p>
        <p>VisitLanka is an independent travel guide developed by Prabuddha Bandara. Explore Sri Lanka, compare destinations and build an itinerary in your browser.</p>
        <p>The travel studio connects saved places with a map, personal notes and weather forecasts. Confirm opening times, admission fees and access rules with the venue before you leave.</p>
      </div>
      <figure className="story-photos">
        <div className="story-main">
          <img loading="lazy" src={images + 'mirissa.webp'} alt="Turquoise water swirling around boulders off Mirissa Beach" />
        </div>
        <div className="story-inset">
          <img loading="lazy" src={images + 'recommendations/mirissa.webp'} alt="Coconut palms above the ocean at Mirissa" />
        </div>
        <figcaption>Mirissa · Southern Province <span>South coast</span></figcaption>
      </figure>
    </section>
  )
}

function Developer() {
  const [index, setIndex] = useState(0)
  const feature = features[index]
  const move = delta => setIndex(i => (i + delta + features.length) % features.length)

  return (
    <section className="about-width about-section maker" aria-labelledby="developer">
      <h2 id="developer">Meet the <em>developer</em></h2>
      <div className="maker-grid">
        <article className="maker-bio">
          <header>
            <div className="maker-avatar" aria-hidden="true">
              PB
              <img loading="lazy" src="https://avatars.githubusercontent.com/u/196282765?s=200"
                alt="" referrerPolicy="no-referrer" onError={event => { event.currentTarget.hidden = true }} />
            </div>
            <div>
              <span className="maker-label">Developer · Sri Lanka</span>
              <h3>Prabuddha Bandara</h3>
            </div>
          </header>
          <p>I built VisitLanka to help you turn a place that catches your eye into a trip you can plan. You can explore Sigiriya in 3D, save a beach for later and map out the stops in between.</p>
          <div className="maker-stack" aria-label="Built with">
            {['React', 'TypeScript', 'GSAP', 'Three.js'].map(item => <span key={item}>{item}</span>)}
          </div>
          <div className="maker-links">
            <a href="https://github.com/Prabuddha-B"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 1a11 11 0 0 0-3.5 21.4c.6.1.8-.2.8-.6v-2c-3.4.7-4.1-1.5-4.1-1.5-.5-1.3-1.3-1.6-1.3-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.6.9.1-.7.4-1.2.7-1.5-2.7-.3-5.5-1.3-5.5-6A4.7 4.7 0 0 1 5.8 7c-.1-.3-.6-1.6.1-3.3 0 0 1-.3 3.4 1.3a12 12 0 0 1 5.5 0c2.3-1.6 3.3-1.3 3.3-1.3.7 1.7.2 3 .1 3.3a4.7 4.7 0 0 1 1.3 3.5c0 4.7-2.8 5.7-5.5 6 .5.4.8 1.1.8 2.2v3.1c0 .4.2.7.8.6A11 11 0 0 0 12 1Z" />
                    </svg> GitHub</a>
            <PrabuddhaLinkedIn />
            <a href={import.meta.env.BASE_URL + 'contact.html'}>Get in touch <ArrowUpRight size={17} /></a>
          </div>
        </article>
        <div className="maker-gallery" role="group" aria-label="VisitLanka features" aria-roledescription="carousel">
          <img key={feature.image} loading="lazy" src={images + feature.image} alt="" />
          <div className="maker-tools">
            <a href="https://github.com/Prabuddha-B/visitLanka"><CodeXml size={18} /> Source code <ArrowUpRight size={16} /></a>
            <div>
              <button onClick={() => move(-1)} aria-label="Previous feature"><ArrowLeft size={18} /></button>
              <button onClick={() => move(1)} aria-label="Next feature"><ArrowRight size={18} /></button>
            </div>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <span className="maker-label">Inside VisitLanka &nbsp; / &nbsp; 0{index + 1} of 0{features.length}</span>
            <h3>{feature.title}</h3>
            <a className="feature-open" href={import.meta.env.BASE_URL + feature.href}
              target={index === 0 ? '_blank' : undefined} rel="noopener noreferrer">
              {feature.action} <ArrowUpRight size={18} />
              {index === 0 && <span className="sr-only"> (opens in a new tab)</span>}
            </a>
          </div>
        </div>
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
        <p>Use this checklist when suggesting a correction or contributing a destination guide.</p>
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

// Destination map and local time.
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
        <h2>Explore <em>Kandy</em></h2>
        <p>Use this map of central Kandy to explore the area around the lake and the Temple of the Sacred Tooth Relic.</p>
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
        <Developer />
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
