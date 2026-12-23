import { useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ContactForm from './components/ContactForm'
import './styles/main.css'
import './styles/contact.css'

gsap.registerPlugin(ScrollTrigger)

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
      gsap.from('.contact-intro > *, .contact-welcome, .contact-form > *', {
        opacity: 0, y: 14, duration: 0.7, stagger: 0.08, ease: 'power2.out',
        clearProps: 'transform,opacity',
      })
    }, page)
    return () => media.revert()
  }, [])

  return (
    <>
      <a className="skip-link" href="#topics">Skip to contact form</a>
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
              <p>Spotted an error? Share the destination name and a link to the source so I can check it.</p>
              <span><i aria-hidden="true" />Pasikuda · Sri Lanka</span>
            </div>
          </div>
          <ContactForm />
        </div>
      </main>
      <Footer />
    </>
  )
}

createRoot(document.getElementById('root')).render(<Contact />)
