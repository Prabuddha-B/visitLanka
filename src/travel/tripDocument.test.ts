import { test, expect } from 'vitest'
import {
  parseTrip,
  serializeTrip,
  summary,
  tripFilename,
  fileLimit,
  readTrip,
} from './tripDocument'
import type { Trip } from './model'
const stop = {
  id: 'ella',
  arrival: '08:05',
  minutes: 65,
  note: '<b>Tea</b> & hills',
}
const trip: Trip = {
  name: 'Hills / Coast',
  start: '2028-02-28',
  days: [[stop, { id: 'kandy', note: '' }], [], [stop]],
}
test('versioned JSON round trip keeps ordering, optional details and literal notes', () => {
  expect(parseTrip(serializeTrip(trip))).toEqual(trip)
  expect(tripFilename('../Hills / Coast?')).toBe('visitlanka-Hills-Coast.json')
})
test('calendar summaries include leap days, empty days and repeated places', () => {
  expect(summary(trip)).toEqual({
    start: '2028-02-28',
    end: '2028-03-01',
    duration: 3,
    stops: 3,
  })
  expect(summary({ ...trip, days: [[]] })).toMatchObject({
    duration: 1,
    stops: 0,
    end: trip.start,
  })
})
test('malformed, unversioned and future documents fail closed', () => {
  for (const text of [
    'null',
    '[]',
    '{',
    JSON.stringify(trip),
    JSON.stringify({ version: 2, trip }),
    JSON.stringify({ version: 1, trip: null }),
    JSON.stringify({ version: 1, trip, saved: [] }),
  ])
    expect(() => parseTrip(text)).toThrow()
})
test('invalid calendar dates and non-string dates are rejected', () => {
  for (const start of [
    '0000-01-01',
    '2027-02-29',
    '2028-04-31',
    '2027-13-12',
    '2028-05-00',
    '2027-2-01',
    ['2027-02-01'],
  ])
    expect(() =>
      parseTrip(JSON.stringify({ version: 1, trip: { ...trip, start } })),
    ).toThrow()
})
test('rejects unknown destinations and enforces planner bounds', () => {
  const reject = (changes: object) =>
    expect(() =>
      parseTrip(JSON.stringify({ version: 1, trip: { ...trip, ...changes } })),
    ).toThrow()
  for (const changes of [
    { id: 'unknown' },
    { minutes: -1 },
    { minutes: 1441 },
    { arrival: '24:00' },
    { note: 'x'.repeat(241) },
    { extra: true },
  ])
    reject({ days: [[{ ...stop, ...changes }]] })
  for (const days of [[], Array(8).fill([]), [[stop, stop]], [null]])
    reject({ days })
  reject({ name: ' ' })
  reject({ name: 'x'.repeat(61) })
})
test('rejects oversized files before decoding', async () => {
  await expect(
    readTrip(new File(['x'.repeat(fileLimit + 1)], 'trip.json')),
  ).rejects.toThrow('256 KB')
  await expect(
    readTrip(new File([serializeTrip(trip)], 'trip.json')),
  ).resolves.toEqual(trip)
})
