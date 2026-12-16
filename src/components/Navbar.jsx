import { useRef, useState } from 'react'
import Logo from './Logo'
import SearchBar from './SearchBar'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)

  function closeOnEscape(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      toggle.current.focus()
    }
  }

  return (
    <header className="site-header relative z-10">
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
        <div id="navigation" className={open ? 'is-open' : ''}>
          <div className="links flex items-center justify-between">
            <a href="index.html" aria-current="page">Home</a>
            <a href="about.html">About Us</a>
            <a href="contact.html">Contact Us</a>
          </div>
          <SearchBar />
        </div>
      </nav>
    </header>
  )
}
