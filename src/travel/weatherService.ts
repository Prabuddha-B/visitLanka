import { useSyncExternalStore } from 'react'
import { coords } from './coordinates'

export type DayWeather = {
  date: string
  code: number
  high: number
  low: number
  rain: number | null
}
export type Weather = {
  time: string
  temperature: number
  feels: number
  humidity: number
  wind: number
  daylight: boolean
  code: number
  days: DayWeather[]
}
const conditions: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Rime fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  55: 'Dense drizzle',
  56: 'Light freezing drizzle',
  57: 'Dense freezing drizzle',
  61: 'Light rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Heavy freezing rain',
  71: 'Light snow',
  73: 'Moderate snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Light showers',
  81: 'Moderate showers',
  82: 'Violent showers',
  85: 'Light snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with light hail',
  99: 'Thunderstorm with heavy hail',
}
export function condition(code: number, daylight = true) {
  const label = conditions[code]
  const kind = !label
    ? 'unknown'
    : code <= 1
      ? daylight
        ? 'sun'
        : 'moon'
      : code === 2
        ? daylight
          ? 'sunCloud'
          : 'moonCloud'
        : code === 3
          ? 'cloud'
          : code < 50
            ? 'fog'
            : code < 60
              ? 'drizzle'
              : code >= 95
                ? 'storm'
                : code >= 85 || (code >= 71 && code <= 77)
                  ? 'snow'
                  : 'rain'
  return { label: label ?? 'Unknown condition', kind } as const
}
// Both the itinerary and timezone=auto daily keys are local calendar dates.
// UTC here is only for calendar arithmetic, never a conversion of a local time.
export function forecastFor(days: DayWeather[], start: string, offset: number) {
  const date = new Date(start + 'T00:00:00Z')
  date.setUTCDate(date.getUTCDate() + offset)
  return days.find((d) => d.date === date.toISOString().slice(0, 10))
}
function invalid(): never {
  throw Error('Invalid forecast')
}
function record(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid()
  return value as Record<string, unknown>
}
function number(value: unknown, min = -Infinity, max = Infinity) {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < min ||
    value > max
  )
    invalid()
  return value
}
function code(value: unknown) {
  const result = number(value, 0, 99)
  if (!Number.isInteger(result)) invalid()
  return result
}
function validDate(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  )
}
export function parseWeather(value: unknown): Weather {
  const raw = record(value),
    c = record(raw.current),
    d = record(raw.daily)
  const dates = d.time
  if (
    typeof c.time !== 'string' ||
    !validDate(c.time.slice(0, 10)) ||
    !/^.{10}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(c.time) ||
    (c.is_day !== 0 && c.is_day !== 1) ||
    !Array.isArray(dates) ||
    dates.length < 5 ||
    dates.length > 16
  )
    invalid()
  const count = dates.length
  const days = dates.map((date, i) => {
    if (!validDate(date) || (i > 0 && date <= dates[i - 1])) invalid()
    function at(field: string) {
      const values = d[field]
      if (!Array.isArray(values) || values.length !== count) invalid()
      return values[i] as unknown
    }
    const rain = at('precipitation_probability_max'),
      low = number(at('temperature_2m_min'))
    return {
      date,
      code: code(at('weather_code')),
      low,
      high: number(at('temperature_2m_max'), low),
      rain: rain === null ? null : number(rain, 0, 100),
    }
  })
  return {
    time: c.time,
    temperature: number(c.temperature_2m),
    feels: number(c.apparent_temperature),
    humidity: number(c.relative_humidity_2m, 0, 100),
    wind: number(c.wind_speed_10m, 0),
    daylight: c.is_day === 1,
    code: code(c.weather_code),
    days,
  }
}
async function request(point: [number, number], signal: AbortSignal) {
  const params = new URLSearchParams({
    latitude: String(point[0]),
    longitude: String(point[1]),
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day',
    daily:
      'weather_code,temperature_2m_min,temperature_2m_max,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '16',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
  })
  const response = await fetch(
    'https://api.open-meteo.com/v1/forecast?' + params,
    { signal },
  )
  if (!response.ok) throw Error('Weather unavailable')
  return parseWeather(await response.json())
}

type Snapshot = {
  data?: Weather
  loading: boolean
  error?: string
  stale?: boolean
}
const ttl = 30 * 60 * 1000
export function weatherSource(point?: [number, number]) {
  let state: Snapshot = { loading: !!point },
    expires = 0
  const listeners = new Set<() => void>()
  let refresh: ReturnType<typeof setTimeout> | undefined
  let pending: AbortController | undefined
  function publish(next: Snapshot) {
    state = next
    listeners.forEach((fn) => fn())
  }
  function schedule() {
    clearTimeout(refresh)
    refresh = setTimeout(load, Math.max(0, expires - Date.now()))
  }
  async function load() {
    if (!point || pending || !listeners.size) return
    if (expires > Date.now()) {
      schedule()
      return
    }
    const controller = new AbortController()
    pending = controller
    publish({ data: state.data, stale: !!state.data, loading: true })
    const timeout = setTimeout(() => controller.abort(), 10000)
    try {
      const data = await request(point, controller.signal)
      if (controller.signal.aborted) throw Error()
      if (pending !== controller) return
      expires = Date.now() + ttl
      publish({ data, loading: false })
      schedule()
    } catch {
      if (pending !== controller) return
      const error = controller.signal.aborted
        ? 'Weather timed out'
        : globalThis.navigator?.onLine === false
          ? 'Offline'
          : 'Weather unavailable'
      publish({ data: state.data, stale: !!state.data, loading: false, error })
    } finally {
      clearTimeout(timeout)
      if (pending === controller) pending = undefined
    }
  }
  function subscribe(fn: () => void) {
    listeners.add(fn)
    if (listeners.size === 1) {
      globalThis.addEventListener?.('online', load)
      void load()
    }
    return () => {
      listeners.delete(fn)
      if (listeners.size) return
      clearTimeout(refresh)
      globalThis.removeEventListener?.('online', load)
      pending?.abort()
      pending = undefined
    }
  }
  return { subscribe, read: () => state, retry: load }
}
const sources = new Map<string, ReturnType<typeof weatherSource>>()
export function useWeather(id: string) {
  const point = coords.get(id),
    key = point?.join(',') ?? 'unknown'
  let source = sources.get(key)
  if (!source) {
    source = weatherSource(point)
    sources.set(key, source)
  }
  return {
    ...useSyncExternalStore(source.subscribe, source.read),
    retry: source.retry,
  }
}
