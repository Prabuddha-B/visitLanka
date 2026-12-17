import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ContactForm from './components/ContactForm'
import './styles/main.css'
import './styles/contact.css'

gsap.registerPlugin(ScrollTrigger)

const kandyTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit',
})

// Schedule each update at the next minute boundary regardless of when the visitor opened the page.
function KandyClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setTimeout(() => setNow(new Date()), 60000 - Date.now() % 60000)
    return () => clearTimeout(timer)
  }, [now])

  return (
    <time dateTime={now.toISOString()}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" /><path d="M12 6v6l4 2" />
      </svg>
      {kandyTime.format(now)} in Kandy
    </time>
  )
}

function ContactInfo() {
  return (
    <section className="contact-info" aria-label="Office and social links">
      <div>
        <p className="results-label">Kandy office</p>
        <address>12 Lake Lane, Kandy, Sri Lanka <span>(sample address)</span></address>
      </div>
      <KandyClock />
      <div className="social-links">
        <a href="https://github.com/Prabuddha-B">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 21v-3c-3 .8-4-1-4-1l-1-1m11 5v-3c0-1-.3-1.6-1-2 3-.4 6-1.5 6-6 0-1.3-.4-2.4-1.3-3.3.3-1 .3-2-.1-3.2-1.3 0-2.4.5-3.5 1.3a13 13 0 0 0-6.2 0C7.8 4 6.7 3.5 5.4 3.5c-.4 1.2-.4 2.2-.1 3.2A4.6 4.6 0 0 0 4 10c0 4.5 3 5.6 6 6-.7.4-1 1-1 2" />
          </svg>
          GitHub
        </a>
        <a href="https://www.linkedin.com/in/prabuddhabandara/">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="2" y="2" width="20" height="20" rx="4" />
            <path d="M7 10v7m0-10v.2M11 17v-7m0 3c0-4 6-4 6 0v4" />
          </svg>
          LinkedIn
        </a>
      </div>
    </section>
  )
}

function Contact() {
  const page = useRef(null)
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to('.contact-photo', {
        yPercent: 9, ease: 'none',
        scrollTrigger: { trigger: '.contact-scene', start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.to('.contact-photo img', {
        scale: 1.045, duration: 24, ease: 'sine.inOut', repeat: -1, yoyo: true,
      })
      gsap.from('.contact-intro > *, .contact-welcome, .contact-form > *, .contact-info', {
        opacity: 0, y: 14, duration: 0.7, stagger: 0.08, ease: 'power2.out',
        clearProps: 'transform,opacity',
      })
    }, page)
    return () => media.revert()
  }, [])

  return (
    <>
      <a className="skip-link" href="#name">Skip to contact form</a>
      <Navbar contact />
      <main className="contact" ref={page}>
        <div className="contact-split">
          <div className="contact-scene">
            <div className="contact-photo">
              <img src={import.meta.env.BASE_URL + 'images/island/pasikuda.webp'}
                alt="A cyclist silhouetted against the setting sun in shallow water at Pasikuda"
                fetchPriority="high" />
            </div>
            <div className="contact-intro">
              <p className="results-label">Contact VisitLanka</p>
              <h1>Let’s start a <em>conversation.</em></h1>
            </div>
            <div className="contact-welcome">
              <p>Planning a trip or spotted a detail we should update? Tell us which destination you have in mind.</p>
              <span><i aria-hidden="true" />Pasikuda · Sri Lanka</span>
            </div>
          </div>
          <ContactForm />
        </div>
        <ContactInfo />
      </main>
      <Footer />
    </>
  )
}

createRoot(document.getElementById('root')).render(<Contact />)
