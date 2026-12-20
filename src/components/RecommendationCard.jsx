import {CardTools} from '../travel/Collection'
import { createContext, useContext, useMemo, useState } from 'react'

export const TimeContext = createContext(null)

// LocalClocks supplies one shared instant. Each destination's IANA zone determines its local offset.
function LocalTime({ timeZone }) {
  const now = useContext(TimeContext)
  const format = useMemo(() => new Intl.DateTimeFormat('en-GB', {
    timeZone, hour: '2-digit', minute: '2-digit',
  }), [timeZone])

  return (
    <time dateTime={now.toISOString()}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 6v6l4 2" />
      </svg>
      Local time {format.format(now)}
    </time>
  )
}

export default function RecommendationCard({ place }) {
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)

  return (
    <article className="recommendation">
      <div className="card-photo">
        {place.image && !failed ? (
          <img src={import.meta.env.BASE_URL + place.image} alt={place.imageAlt}
            style={{ objectPosition: place.imagePosition }}
            loading="lazy" decoding="async" onError={() => setFailed(true)} />
        ) : (
          <div className="photo-placeholder" aria-hidden="true">
            <span>{place.category}</span>
            Photo coming soon
          </div>
        )}
        <CardTools place={place} open={open} set={setOpen} />
      </div>
      <div className="card-copy">
        <div className="place-info">
          <span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.75" />
            </svg>
            {place.country}
            {place.location !== place.name && !place.name.startsWith(place.location) && (
              <small>· {place.location}</small>
            )}
          </span>
          <LocalTime timeZone={place.timeZone} />
        </div>
        <h3><button onClick={() => setOpen(true)}>{place.name}</button></h3>
        <p>{place.description}</p>
        <p className="travel-tip"><strong>Travel tip</strong> {place.travelTip}</p>
      </div>
    </article>
  )
}
