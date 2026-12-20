import { test, expect, vi, afterEach } from 'vitest'
import {
  condition,
  parseWeather,
  forecastFor,
  weatherSource,
} from './weatherService'
const point: [number, number] = [6.8667, 81.0466]
const sample = {
  current: {
    time: '2026-12-30T15:15',
    temperature_2m: 21,
    apparent_temperature: 23,
    relative_humidity_2m: 45,
    weather_code: 2,
    wind_speed_10m: 10,
    is_day: 1,
  },
  daily: {
    time: [
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ],
    weather_code: [0, 2, 63, 45, 95],
    temperature_2m_min: [12, 13, 9, 11, 10],
    temperature_2m_max: [22, 23, 19, 21, 20],
    precipitation_probability_max: [0, 15, 90, null, 75],
  },
}
function mock() {
  vi.useFakeTimers()
  const fetch = vi
    .fn()
    .mockResolvedValue({ ok: true, json: async () => sample })
  vi.stubGlobal('fetch', fetch)
  return fetch
}
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})
test('WMO mapping accounts for daylight and precipitation type', () => {
  expect(condition(0, false).kind).toBe('moon')
  expect(condition(2).kind).toBe('sunCloud')
  expect(condition(48).kind).toBe('fog')
  expect(condition(53).kind).toBe('drizzle')
  expect(condition(67).kind).toBe('rain')
  expect(condition(86).kind).toBe('snow')
  expect(condition(99).kind).toBe('storm')
  expect(condition(4).kind).toBe('unknown')
})
test('selects only exact destination calendar dates including across years', () => {
  const { days } = parseWeather(sample)
  expect(forecastFor(days, '2026-12-30', 2)).toMatchObject({
    date: '2027-01-01',
    high: 19,
    code: 63,
  })
  expect(forecastFor(days, '2026-12-30', 3)?.rain).toBeNull()
  expect(forecastFor(days, '2026-12-29', 0)).toBeUndefined()
  expect(forecastFor(days, '2027-01-03', 1)).toBeUndefined()
})
test('invalid and incomplete forecasts cannot supply invented values', () => {
  for (const bad of [
    null,
    { error: true },
    { ...sample, current: { ...sample.current, relative_humidity_2m: 105 } },
    { ...sample, current: { ...sample.current, temperature_2m: null } },
    { ...sample, daily: { ...sample.daily, weather_code: [1] } },
  ])
    expect(() => parseWeather(bad)).toThrow()
})
test('lazy subscriptions share requests and 30 minute cache, stale after failed refresh', async () => {
  const fetch = mock(),
    source = weatherSource(point)
  expect(fetch).not.toHaveBeenCalled()
  const first = source.subscribe(vi.fn()),
    second = source.subscribe(vi.fn())
  expect(fetch).toHaveBeenCalledTimes(1)
  expect(fetch.mock.calls[0][0]).toContain('timezone=auto&forecast_days=16')
  await vi.advanceTimersByTimeAsync(0)
  first()
  second()
  await vi.advanceTimersByTimeAsync(1799999)
  const stop = source.subscribe(vi.fn())
  expect(fetch).toHaveBeenCalledTimes(1)
  fetch.mockResolvedValueOnce({ ok: false })
  await vi.advanceTimersByTimeAsync(1)
  expect(source.read()).toMatchObject({
    stale: true,
    error: 'Weather unavailable',
    data: { temperature: 21 },
  })
  await source.retry()
  expect(source.read().error).toBeUndefined()
  expect(source.read().stale).toBeFalsy()
  stop()
})
test('only the last consumer cancels and an obsolete result cannot replace a retry', async () => {
  const fetch = mock(),
    source = weatherSource(point)
  let finish!: (r: unknown) => void
  fetch.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = resolve
      }),
  )
  const a = source.subscribe(vi.fn()),
    b = source.subscribe(vi.fn())
  const signal = fetch.mock.calls[0][1].signal
  a()
  expect(signal.aborted).toBe(false)
  b()
  expect(signal.aborted).toBe(true)
  const stop = source.subscribe(vi.fn())
  await vi.advanceTimersByTimeAsync(0)
  finish({ ok: false })
  await vi.advanceTimersByTimeAsync(0)
  expect(source.read().data?.temperature).toBe(21)
  expect(source.read().error).toBeUndefined()
  stop()
})
test('timeout, network failure and invalid JSON leave a retryable source', async () => {
  const fetch = mock(),
    source = weatherSource(point)
  fetch.mockImplementationOnce(
    (_, { signal }) =>
      new Promise((_, reject) =>
        signal.addEventListener('abort', () => reject(Error())),
      ),
  )
  const stop = source.subscribe(vi.fn())
  await vi.advanceTimersByTimeAsync(10000)
  expect(source.read().error).toBe('Weather timed out')
  fetch.mockRejectedValueOnce(Error('Network'))
  await source.retry()
  expect(source.read().error).toBeTruthy()
  fetch.mockResolvedValueOnce({ ok: true, json: async () => null })
  await source.retry()
  expect(source.read().data).toBeUndefined()
  await source.retry()
  expect(source.read().data).toBeDefined()
  stop()
})
