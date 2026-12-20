import {Saved} from '../travel/Collection'
import ThemeToggle from './ThemeToggle'
import { gsap } from 'gsap'
import { useLayoutEffect, useRef, useState } from 'react'
import Logo from './Logo'
import SearchBar from '../travel/SearchBar'

export default function Navbar({ about = false, contact = false, inputRef, onSearch, onClear, query, revision }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)

  const header = useRef(null)

  useLayoutEffect(() => {
    const bar = header.current
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(bar, { opacity: 0, duration: 0.85, ease: 'power2.out' })
    })

    if (contact) return () => media.revert()

    // Switch to an opaque bar before the ivory content reaches the links.
    const observer = new IntersectionObserver(([entry]) => {
      bar.classList.toggle('solid', !entry.isIntersecting)
    }, { rootMargin: '-150px 0px 0px' })
    observer.observe(document.querySelector(about ? '.about-hero' : '.island'))
    return () => {
      observer.disconnect()
      media.revert()
    }
  }, [about, contact])

  function closeOnEscape(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      toggle.current.focus()
    }
  }

  return (
    <header ref={header} className={`site-header inset-x-0 top-0 z-10 ${contact ? 'sticky solid' : 'fixed'}`}>
      <nav aria-label="Main" onKeyDown={closeOnEscape} onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}>
        <Logo />
        <button type="button" className="menu-toggle" ref={toggle} aria-expanded={open}
          aria-controls="navigation" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'}
          <svg viewBox="0 0 24 24" width="24" stroke="currentColor" aria-hidden="true">
            <path d={open ? 'M4 4L20 20M4 20L20 4' : 'M1 6H23M1 12H23M1 18H23'} />
          </svg>
        </button>
        <div data-lenis-prevent="" id="navigation" className={open ? 'is-open' : ''}>
          <div className="links flex items-center justify-between">
            <a href="index.html" aria-current={about || contact ? undefined : 'page'}>Home</a>
            {onSearch && <button className="openExplorer" aria-controls="recommendations"
              onClick={event => { setOpen(false); onSearch(null, open ? toggle.current : event.currentTarget) }}>Explore</button>}
            <a href="about.html" aria-current={about ? 'page' : undefined}>About Us</a>
            <a href="contact.html" aria-current={contact ? 'page' : undefined}>Contact Us</a>
            {onSearch && <a className="goPlan" href="planner.html">Plan trip ↗</a>}
          </div>
          {onSearch && <SearchBar key={revision + ":" + query} query={query} inputRef={inputRef} onSearch={query => { setOpen(false); onSearch(query) }} onClear={() => {
            if (open) {
              setOpen(false)
              toggle.current.focus()
            }
            onClear()
          }} />}
        </div>
        {onSearch && <Saved explore={() => onSearch(null)} />}
        <ThemeToggle />
      </nav>
    </header>
  )
}
