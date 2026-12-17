import { useState } from 'react'

const emailAddress = 'hello@visitlanka.example'
const limit = 1000

function validationMessage(field) {
  const missing = {
    name: 'Enter your full name.',
    email: 'Enter your email address.',
    message: 'Write a message before opening your draft.',
  }
  if (!field.value.trim()) return missing[field.name]
  if (field.validity.typeMismatch) return 'Use an email address such as name@example.com.'
  if (field.name === 'message' && field.value.length > limit) return 'Use 1000 characters or fewer.'
  return ''
}

// Open a draft in the visitor's mail app. Encode each value separately so punctuation cannot add URL parameters.
function draftUrl(form) {
  const data = new FormData(form)
  const enquiry = data.get('enquiry') || 'General enquiry'
  const body = [
    'Full name: ' + data.get('name').trim(),
    'Email: ' + data.get('email').trim(),
    'Enquiry: ' + enquiry,
    '',
    data.get('message').replace(/\r?\n/g, '\r\n'),
  ].join('\r\n')
  return 'mailto:' + emailAddress + '?subject=' + encodeURIComponent('VisitLanka — ' + enquiry)
    + '&body=' + encodeURIComponent(body)
}

function CopyEmail() {
  const [feedback, setFeedback] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(emailAddress)
      setFeedback('Copied')
    } catch {
      setFeedback('Select the address to copy it manually.')
    }
  }

  return (
    <div className="contact-email">
      <a href={'mailto:' + emailAddress}>{emailAddress}</a>
      <button type="button" aria-label="Copy email address" onClick={copy}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="8" y="8" width="13" height="13" rx="2" />
          <path d="M16 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h1" />
        </svg>
        Copy
      </button>
      <span role="status">{feedback}</span>
    </div>
  )
}

export default function ContactForm() {
  const [errors, setErrors] = useState({})
  const [length, setLength] = useState(0)

  function validate(field) {
    setErrors(previous => ({ ...previous, [field.name]: validationMessage(field) }))
  }

  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const invalid = {}
    for (const field of form.querySelectorAll('[required]')) {
      const error = validationMessage(field)
      if (error) invalid[field.name] = error
    }
    setErrors(invalid)
    const first = Object.keys(invalid)[0]
    if (first) {
      form.elements.namedItem(first).focus()
      return
    }
    window.location.href = draftUrl(form)
  }

  // Validate on blur first. Once checked, update the field's feedback as the visitor types.
  function fieldProps(name) {
    return {
      id: name, name, required: true, placeholder: ' ',
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': name + '-error' + (name === 'message' ? ' counter' : ''),
      onBlur: event => validate(event.target),
      onChange(event) {
        if (name === 'message') setLength(event.target.value.length)
        if (name in errors) validate(event.target)
      },
    }
  }

  return (
    <section className="contact-form" aria-labelledby="form-heading">
      <h2 id="form-heading">Write to <em>us.</em></h2>
      <CopyEmail />
      <form onSubmit={submit} noValidate aria-describedby="notice">
        <div className="contact-field">
          <input {...fieldProps('name')} autoComplete="name" />
          <label htmlFor="name">Full name</label>
          <p id="name-error" role="alert">{errors.name}</p>
        </div>
        <div className="contact-field">
          <input {...fieldProps('email')} type="email" autoComplete="email" />
          <label htmlFor="email">Email address</label>
          <p id="email-error" role="alert">{errors.email}</p>
        </div>
        <div className="contact-field">
          <select name="enquiry" id="enquiry" defaultValue="">
            <option value="">Choose a topic</option>
            <option>Trip planning</option>
            <option>Destination correction</option>
            <option>Editorial contribution</option>
            <option>Other</option>
          </select>
          <label htmlFor="enquiry">Enquiry type (optional)</label>
        </div>
        <div className="contact-field">
          <textarea {...fieldProps('message')} maxLength={limit} rows="4" />
          <label htmlFor="message">Message</label>
          <div className="message-meta">
            <p id="message-error" role="alert">{errors.message}</p>
            <span id="counter">{length} / {limit}</span>
          </div>
        </div>
        <p id="notice">This demo opens a draft in your email app. The sample address cannot receive messages.</p>
        <button type="submit" className="draft-button">
          Open email draft
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 12h18m-8-8 8 8-8 8" />
          </svg>
        </button>
      </form>
    </section>
  )
}
