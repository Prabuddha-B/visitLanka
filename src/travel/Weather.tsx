import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudOff,
  RefreshCw,
  Droplet,
  Wind,
} from 'lucide-react'
import { condition, forecastFor, useWeather } from './weatherService'
import './weather.css'

const icons = {
  sun: Sun,
  moon: Moon,
  sunCloud: CloudSun,
  moonCloud: CloudMoon,
  cloud: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  snow: CloudSnow,
  storm: CloudLightning,
  unknown: CloudOff,
}
const weekday = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  timeZone: 'UTC',
})
const degrees = (n: number) => Math.round(n) + '°'
function Sky({ code, daylight = true }: { code: number; daylight?: boolean }) {
  const { kind, label } = condition(code, daylight)
  const Icon = icons[kind]
  return <Icon aria-label={label} role="img" />
}
function Retry({ retry }: { retry: () => void }) {
  return (
    <button
      className="wxRetry"
      aria-label="Retry weather"
      title="Retry weather"
      onClick={(e) => {
        e.stopPropagation()
        retry()
      }}
    >
      <RefreshCw />
    </button>
  )
}
export function WeatherCredit() {
  return (
    <a
      className="wxCredit"
      href="https://open-meteo.com/"
      target="_blank"
      rel="noopener noreferrer"
    >
      Weather by Open-Meteo
    </a>
  )
}
export function WeatherPanel({ id }: { id: string }) {
  const { data, stale, error, loading, retry } = useWeather(id)
  const sky = data && condition(data.code, data.daylight)
  return (
    <div
      className="wxPanel"
      role="region"
      aria-label="Local weather"
      aria-busy={loading}
      data-sky={sky?.kind}
    >
      {data && sky ? (
        <>
          <div className="wxNow">
            <Sky code={data.code} daylight={data.daylight} />
            <b>{degrees(data.temperature)}C</b>
            <div>
              {sky.label}
              <time dateTime={data.time}>
                Local model · {data.time.slice(0, 10)} · {data.time.slice(11)}
              </time>
            </div>
          </div>
          <div className="wxMetrics">
            <span>Feels like {degrees(data.feels)}</span>
            <span>
              <Droplet />
              Humidity {data.humidity}%
            </span>
            <span>
              <Wind />
              Wind {data.wind} km/h
            </span>
          </div>
          <ol className="wxDays" aria-label="Five-day forecast">
            {data.days.slice(0, 5).map((d) => (
              <li key={d.date} title={condition(d.code).label}>
                <time dateTime={d.date}>
                  {weekday.format(new Date(d.date))}
                </time>
                <Sky code={d.code} />
                <div
                  aria-label={
                    'High ' + degrees(d.high) + ', low ' + degrees(d.low)
                  }
                >
                  {degrees(d.high)} <span>{degrees(d.low)}</span>
                </div>
                <span
                  aria-label={
                    d.rain === null
                      ? 'Precipitation probability unavailable'
                      : 'Precipitation probability ' + d.rain + '%'
                  }
                >
                  <Droplet />
                  {d.rain === null ? '—' : d.rain + '%'}
                </span>
              </li>
            ))}
          </ol>
        </>
      ) : loading ? (
        <div className="wxSkeleton" aria-label="Loading weather" />
      ) : null}
      <div className="wxFoot">
        <span role="status">
          {stale ? 'Stale · ' : ''}
          {error ?? (loading ? 'Updating…' : '')}
        </span>
        {error && <Retry retry={retry} />}
        <WeatherCredit />
      </div>
    </div>
  )
}
export function StopWeather({
  id,
  start,
  day,
}: {
  id: string
  start: string
  day: number
}) {
  const { data, stale, error, loading, retry } = useWeather(id)
  const forecast = data && forecastFor(data.days, start, day)
  return (
    <div
      className="wxBadge"
      role="status"
      aria-busy={loading}
      title={
        forecast
          ? forecast.date + ' · ' + condition(forecast.code).label
          : error
      }
    >
      {stale && 'Stale '}
      {forecast ? (
        <>
          <Sky code={forecast.code} />
          {degrees(forecast.high)} / {degrees(forecast.low)}C
        </>
      ) : loading && !data ? (
        <span className="wxSkeleton" aria-label="Loading forecast" />
      ) : error && !data ? (
        error
      ) : (
        'Forecast unavailable'
      )}
      {error && <Retry retry={retry} />}
    </div>
  )
}
