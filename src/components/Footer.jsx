import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div>
          <Logo />
          <p>An island, a thousand stories.</p>
        </div>
        <nav aria-label="Footer">
          <a href="index.html">Home</a>
          <a href="about.html">About Us</a>
          <a href="contact.html">Contact Us</a>
        </nav>
      </div>
      <div className="footer-credits">
        <p>© {new Date().getFullYear()} VisitLanka</p>
        <p>Developed by <a href="https://github.com/Prabuddha-B">Prabuddha Bandara</a></p>
      </div>
    </footer>
  )
}
