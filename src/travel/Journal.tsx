import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MapPin, Printer, X } from 'lucide-react'
import Logo from '../components/Logo'
import { dateAt, type Trip } from './model'
import { lookup, photo } from './places'
import { coords } from './coordinates'
import { summary } from './tripDocument'
import { condition, forecastFor, useWeather } from './weatherService'
import { WeatherCredit } from './Weather'

const calendar = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})
export function TripSummary({ trip }: { trip: Trip }) {
  const info = summary(trip)
  return (
    <div className="journalSummary">
      <span>
        {calendar.format(new Date(info.start))}
        {info.duration > 1 && ' – ' + calendar.format(new Date(info.end))}
      </span>
      <span>
        {info.duration} {info.duration === 1 ? 'day' : 'days'}
      </span>
      <span>
        {info.stops} {info.stops === 1 ? 'stop' : 'stops'}
      </span>
    </div>
  )
}
function Forecast({
  id,
  start,
  day,
}: {
  id: string
  start: string
  day: number
}) {
  const { data, loading, stale } = useWeather(id)
  const forecast = data && forecastFor(data.days, start, day)
  if (loading)
    return (
      <span className="journalLoading" aria-busy="true">
        Checking forecast…
      </span>
    )
  if (!forecast) return null
  return (
    <span>
      {stale ? 'Stale forecast · ' : ''}
      {condition(forecast.code).label} · {Math.round(forecast.high)}° /{' '}
      {Math.round(forecast.low)}°C
    </span>
  )
}
export function TravelJournal({ trip }: { trip: Trip }) {
  return (
    <article className="travelJournal">
      <header>
        <div className="journalBrand">
          <Logo />
          <span>Travel journal</span>
        </div>
        <img
          className="journalCover"
          src={import.meta.env.BASE_URL + 'images/travel/planner-hero.jpg'}
          alt="Winding road through the hills"
        />
        <h1>{trip.name}</h1>
        <TripSummary trip={trip} />
      </header>
      {trip.days.map((day, i) => (
        <section key={i} className="journalDay">
          <h2>
            <span>Day {String(i + 1).padStart(2, '0')}</span>
            {dateAt(trip.start, i).toLocaleDateString('en-GB', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </h2>
          {!day.length && <p>No stops planned.</p>}
          {day.map((stop, j) => {
            const p = lookup.get(stop.id),
              point = coords.get(stop.id)
            return (
              <article className="journalStop" key={stop.id}>
                {p && (
                  <img
                    src={photo(p)}
                    alt={p.imageAlt}
                    style={{ objectPosition: p.imagePosition }}
                  />
                )}
                <div>
                  <div className="journalLocation">
                    {String(j + 1).padStart(2, '0')} /{' '}
                    {p?.country ?? 'Unavailable'}
                  </div>
                  <h3>{p?.name ?? stop.id}</h3>
                  <div className="journalMeta">
                    {stop.arrival && <span>Arrival {stop.arrival}</span>}
                    {stop.minutes && <span>{stop.minutes} min</span>}
                    {p && <Forecast id={stop.id} start={trip.start} day={i} />}
                  </div>
                  {stop.note && <p className="journalNote">{stop.note}</p>}
                  {p && (
                    <p>
                      <b>Travel tip</b> {p.travelTip}
                    </p>
                  )}
                  {point && (
                    <a
                      href={
                        'https://www.google.com/maps/search/?api=1&query=' +
                        encodeURIComponent(point.join(','))
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MapPin size={14} />
                      Google Maps
                    </a>
                  )}
                </div>
              </article>
            )
          })}
        </section>
      ))}
      <footer>
        VisitLanka <WeatherCredit />
      </footer>
    </article>
  )
}

export function JournalPreview({
  trip,
  direct,
  close,
}: {
  trip: Trip
  direct: boolean
  close: () => void
}) {
  const overlay = useRef<HTMLDivElement>(null)
  const [printing, prepare] = useState(direct),
    [error, report] = useState('')
  useLayoutEffect(() => {
    const root = document.getElementById('root')!
    const previous = document.activeElement as HTMLElement | null
    root.inert = true
    overlay.current
      ?.querySelector<HTMLButtonElement>('button:not(:disabled)')
      ?.focus()
    return () => {
      root.inert = false
      previous?.focus({ preventScroll: true })
    }
  }, [])
  useEffect(() => {
    if (!printing) return
    let cancelled = false
    const el = overlay.current!
    function done() {
      if (cancelled) return
      prepare(false)
      if (direct) close()
    }
    async function print() {
      try {
        await Promise.all([
          document.fonts.ready,
          ...Array.from(el.querySelectorAll('img'), (image) => image.decode()),
        ])
        while (!cancelled && el.querySelector('.journalLoading'))
          await new Promise((resolve) => setTimeout(resolve, 100))
        if (cancelled) return
        window.addEventListener('afterprint', done, { once: true })
        window.print()
      } catch {
        if (!cancelled) {
          report(
            'Unable to prepare the journal. Check your connection and try again.',
          )
          prepare(false)
        }
      }
    }
    void print()
    return () => {
      cancelled = true
      window.removeEventListener('afterprint', done)
    }
  }, [printing, direct, close])
  return createPortal(
    <div
      className="journalOverlay"
      ref={overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Travel journal preview"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
        if (e.key !== 'Tab') return
        const links = e.currentTarget.querySelectorAll<HTMLElement>(
          'button:not(:disabled),a[href]',
        )
        const first = links[0],
          last = links[links.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }}
    >
      <div className="journalBar">
        <button
          disabled={printing}
          onClick={() => {
            report('')
            prepare(true)
          }}
        >
          <Printer size={18} />
          {printing ? 'Preparing…' : 'Print / Save as PDF'}
        </button>
        <button aria-label="Close journal" onClick={close}>
          <X />
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      <TravelJournal trip={trip} />
    </div>,
    document.body,
  )
}
