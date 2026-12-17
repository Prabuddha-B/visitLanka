import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { photos } from './IslandStrip'
import './IslandJournal.css'

// Only the centre group is exposed to screen readers. The outer copies make both ends visually continuous.
function Frames({ duplicate }) {
  return (
    <div className="vl-group" aria-hidden={duplicate || undefined}>
      {photos.map(([file, title, alt], index) => (
        <figure key={file}>
          <img draggable="false" fetchPriority="low" src={import.meta.env.BASE_URL + 'images/island/' + file} alt={alt} />
          <figcaption><small>{String(index + 1).padStart(2, '0')}</small>{title}</figcaption>
        </figure>
      ))}
    </div>
  )
}

export default function IslandJournal() {
  const strip = useRef(null)
  const step = useRef(null)
  const [frame, setFrame] = useState(0)

  useLayoutEffect(() => {
    const view = strip.current
    const track = view.firstElementChild
    const group = track.children[1]
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const position = { x: 0 }
    let width, stops, tween, drag
    let current = 0
    let target = 0

    // The next copy occupies exactly the same pixels at each wrap.
    function draw() {
      const offset = gsap.utils.wrap(0, width, position.x)
      track.style.transform = 'translate3d(' + (-width - offset) + 'px,0,0)'
      const nearest = stops.reduce((best, x, i) =>
        Math.abs(x - offset) < Math.abs(stops[best] - offset) ? i : best, 0)
      const index = nearest % photos.length
      if (current !== index) {
        current = index
        setFrame(index)
      }
    }

    // Cards alternate in width. Measure their real offsets after resizing and keep the selected frame in view.
    function measure() {
      tween?.kill()
      width = group.getBoundingClientRect().width
      if (!width) return
      stops = Array.from(group.children, card => card.offsetLeft)
      stops.push(width)
      position.x = target = stops[current]
      draw()
    }

    function glide(to, duration) {
      tween?.kill()
      target = to
      tween = gsap.to(position, {
        x: to, duration: reduced.matches ? 0 : duration, ease: 'power3.out', onUpdate: draw,
      })
    }

    step.current = direction => {
      if (drag) return
      const offset = gsap.utils.wrap(0, width, target)
      const next = direction > 0
        ? stops.find(x => x > offset + .5) ?? width
        : stops.findLast(x => x < offset - .5) ?? stops[photos.length - 1] - width
      glide(target - offset + next, .48)
    }

    function start(event) {
      if (!event.isPrimary || event.button !== 0) return
      tween?.kill()
      view.setPointerCapture(event.pointerId)
      view.classList.add('dragging')
      drag = { id: event.pointerId, x: event.clientX, time: event.timeStamp, speed: 0 }
    }

    function move(event) {
      if (drag?.id !== event.pointerId) return
      const delta = drag.x - event.clientX
      const elapsed = Math.max(1, event.timeStamp - drag.time)
      drag.speed = .6 * drag.speed + .4 * delta / elapsed
      drag.time = event.timeStamp
      drag.x = event.clientX
      position.x += delta
      draw()
    }

    function release(event) {
      if (drag?.id !== event.pointerId) return
      view.classList.remove('dragging')
      const coast = !reduced.matches && event.type !== 'pointercancel' && event.timeStamp - drag.time < 100
      const velocity = coast ? gsap.utils.clamp(-4, 4, drag.speed) : 0
      drag = null
      // Estimate where the drag would coast in 190 ms, then snap to the nearest measured card.
      const projected = position.x + velocity * 190
      const offset = gsap.utils.wrap(0, width, projected)
      const snap = stops.reduce((a, b) => Math.abs(a - offset) < Math.abs(b - offset) ? a : b)
      glide(projected - offset + snap, .36 + Math.abs(velocity) * .12)
    }

    measure()
    const observer = new ResizeObserver(() => {
      if (group.getBoundingClientRect().width !== width) measure()
    })
    observer.observe(group)
    const handlers = { pointerdown: start, pointermove: move, pointerup: release,
      pointercancel: release, lostpointercapture: release }
    for (const [type, handler] of Object.entries(handlers)) view.addEventListener(type, handler)
    return () => {
      observer.disconnect()
      tween?.kill()
      for (const [type, handler] of Object.entries(handlers)) view.removeEventListener(type, handler)
    }
  }, [])

  function navigate(event) {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    step.current(event.key === 'ArrowRight' ? 1 : -1)
  }

  return (
    <section className="vl-journal" aria-label="Island journal" onKeyDown={navigate}>
      <div className="vl-head">
        <div>
          <span>Island journal &nbsp; / &nbsp; {photos.length} frames</span>
          <h2>Sri Lanka <em>in motion.</em></h2>
        </div>
        <div className="vl-controls">
          <small>Drag to explore</small>
          <output className="vl-count" aria-label="Current photograph" aria-live="off">
            {String(frame + 1).padStart(2, '0')} / {photos.length}
          </output>
          {[-1, 1].map(direction => (
            <button key={direction} type="button" aria-controls="journal-strip"
              aria-label={direction === 1 ? 'Next photograph' : 'Previous photograph'}
              onClick={() => step.current(direction)}>
              <svg width="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                <path d="M3 12h18m-8-8 8 8-8 8" transform={direction < 0 ? 'rotate(180 12 12)' : undefined} />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <div className="vl-window" id="journal-strip" ref={strip} tabIndex={0} role="region"
        aria-label="Island photographs. Use left and right arrows to browse."
      >
        <div className="vl-track">
          <Frames duplicate />
          <Frames />
          <Frames duplicate />
        </div>
      </div>
    </section>
  )
}

export function PrabuddhaLinkedIn(){
 return <a className="vl-linkedin" href="https://www.linkedin.com/in/prabuddhabandara/" target="_blank" rel="noopener noreferrer" aria-label="Prabuddha Bandara on LinkedIn (opens in a new tab)"><b aria-hidden="true">in</b> LinkedIn ↗</a>
}
