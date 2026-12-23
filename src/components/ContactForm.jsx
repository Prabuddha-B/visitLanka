import { useState } from 'react'
import { ArrowUpRight, CodeXml, Compass, MapPinPlus } from 'lucide-react'

const recipient = 'ptb25803@gmail.com'
const topics = [
  [Compass, 'Travel Inquiry & Tips', 'Tell me where you’d like to go or what you’d like to know.'],
  [MapPinPlus, 'Suggest a Spot', 'Share a place name, map link and what makes it special.'],
  [CodeXml, 'Collab & Engineering', 'Tell me about your project, idea or feedback.'],
]

export default function ContactForm() {
  const [selected, select] = useState(null)
  const [draft, setDraft] = useState('')

  function compose(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const text = name => String(fields.get(name)).trim()
    for (const name of ['name', 'message']) {
      const input = form.elements.namedItem(name)
      if (!text(name)) {
        input.setCustomValidity('Please enter more than spaces.')
        input.reportValidity()
        return
      }
    }
    const body = text('message') + '\r\n\r\n' + text('name') + '\r\n' + text('email')
    const subject = 'VisitLanka — ' + text('topic')
    setDraft(body)
    window.location.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(body)
  }

  return (
    <section className="contact-form" aria-labelledby="form-heading">
      <h2 id="form-heading">Get in Touch.</h2>
      <p>VisitLanka is an independent travel platform built by Prabuddha Bandara.<br />How can I help you explore?</p>
      <form onSubmit={compose} onInput={event => {
        event.target.setCustomValidity('')
        setDraft('')
      }}>
        <fieldset id="topics" tabIndex={-1}>
          <legend>Select a topic</legend>
          <div className="topic-options">
            {topics.map(([Icon, label], index) => (
              <label key={label}>
                <input type="radio" name="topic" value={label} required
                  checked={selected === index} onChange={() => select(index)} />
                <span><Icon aria-hidden="true" />{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="message-panel">
          <input id="name" name="name" autoComplete="name" aria-label="Your name" placeholder="Your Name" required maxLength={80} />
          <input name="email" type="email" autoComplete="email" aria-label="Your email" placeholder="Your Email" required maxLength={254} />
          <textarea name="message" rows={4} required maxLength={1000} aria-label="Your message"
            placeholder={topics[selected]?.[2] ?? 'Your Message (e.g., share a link, feedback, or project idea)'} />
          <div className="message-actions">
            <button type="submit" aria-describedby="draft-note">Send Message <ArrowUpRight aria-hidden="true" /></button>
            <small id="draft-note">Opens a draft for you to send in your email app.</small>
          </div>
          <div role="status" hidden={!draft}>
            No draft opened? Email <a href={'mailto:' + recipient}>{recipient}</a> directly. Your message is still above.
          </div>
        </div>
      </form>
    </section>
  )
}
