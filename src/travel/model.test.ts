import { test, expect } from 'vitest'
import { actions as a, empty, decode, reducer, dateAt } from './model'
const setup = { name: 'Hills to coast', start: '2027-01-31', count: 2 }
const first = reducer(
  reducer(empty, a.setup(setup)),
  a.add({ day: 0, id: 'ella' }),
)
test('bookmarks are independent of stops', () => {
  const saved = reducer(first, a.toggle('ella'))
  expect(reducer(saved, a.erase()).saved).toEqual(['ella'])
  expect(reducer(saved, a.toggle('ella'))).toEqual(first)
})
test('duplicate day entries cannot overwrite notes', () => {
  const annotated = reducer(first, a.edit({ day: 0, id: 'ella', note: 'Tea' }))
  expect(reducer(annotated, a.add({ day: 0, id: 'ella' }))).toEqual(annotated)
  const both = reducer(annotated, a.add({ day: 1, id: 'ella' }))
  expect(reducer(both, a.edit({ day: 0, id: 'ella', move: 1 }))).toEqual(both)
})
test('move preserves notes and prevents shortening occupied days', () => {
  const noted = reducer(first, a.edit({ day: 0, id: 'ella', note: 'Bridge' }))
  const moved = reducer(noted, a.edit({ day: 0, id: 'ella', move: 1 }))
  expect(moved.trip?.days).toEqual([[], [{ id: 'ella', note: 'Bridge' }]])
  expect(reducer(moved, a.setup({ ...setup, count: 1 }))).toEqual(moved)
})
test('stops can reorder and survive serialisation', () => {
  const two = reducer(first, a.add({ day: 0, id: 'kandy' }))
  const result = reducer(two, a.edit({ day: 0, id: 'kandy', shift: -1 }))
  expect(decode(JSON.stringify(result)).trip?.days[0].map((s) => s.id)).toEqual(
    ['kandy', 'ella'],
  )
})
test('invalid and future records are rejected', () => {
  for (const raw of [
    '{',
    '{}',
    JSON.stringify({ ...empty, version: 2 }),
    JSON.stringify({ ...first, trip: { ...first.trip, days: [null] } }),
  ])
    expect(() => decode(raw)).toThrow()
})
test('calendar rolls into February', () =>
  expect(dateAt(setup.start, 1).getDate()).toBe(1))
test('older stops accept optional timing and preserve it across moves', () => {
  const old = decode(JSON.stringify(first))
  const timed = reducer(
    old,
    a.edit({ day: 0, id: 'ella', arrival: '09:15', minutes: 90 }),
  )
  const moved = reducer(timed, a.edit({ day: 0, id: 'ella', move: 1 }))
  expect(decode(JSON.stringify(moved)).trip?.days[1][0]).toEqual({
    id: 'ella',
    note: '',
    arrival: '09:15',
    minutes: 90,
  })
  expect(
    JSON.stringify(
      reducer(moved, a.edit({ day: 1, id: 'ella', minutes: undefined })),
    ),
  ).not.toContain('minutes')
})
test('invalid timing is rejected on input and restore', () => {
  for (const fields of [
    { arrival: '25:00' },
    { minutes: 0 },
    { minutes: 1441 },
    { minutes: 0.5 },
  ]) {
    expect(reducer(first, a.edit({ day: 0, id: 'ella', ...fields }))).toBe(
      first,
    )
    expect(() =>
      decode(
        JSON.stringify({
          ...first,
          trip: {
            ...first.trip,
            days: [[{ id: 'ella', note: '', ...fields }]],
          },
        }),
      ),
    ).toThrow()
  }
})
test('drag across multiple stops preserves order and ignores invalid drops', () => {
  const three = ['kandy', 'galle'].reduce(
    (s, id) => reducer(s, a.add({ day: 0, id })),
    first,
  )
  const result = reducer(three, a.edit({ day: 0, id: 'ella', shift: 2 }))
  expect(result.trip?.days[0].map((s) => s.id)).toEqual([
    'kandy',
    'galle',
    'ella',
  ])
  expect(reducer(result, a.edit({ day: 0, id: 'ella', shift: 1 }))).toBe(result)
})
test('storage rejects impossible or non-string dates instead of silently rolling into March', () => {
  for (const start of [
    '2027-02-29',
    '2026-04-31',
    '0000-01-01',
    ['2027-01-31'],
  ]) {
    expect(() =>
      decode(JSON.stringify({ ...first, trip: { ...first.trip, start } })),
    ).toThrow()
  }
  expect(decode(null)).toEqual(empty)
})
test('setup cannot create a trip that violates storage constraints', () => {
  for (const change of [
    { name: 'a'.repeat(61) },
    { count: 1.5 },
    { start: '2027-02-29' },
  ]) {
    expect(reducer(first, a.setup({ ...setup, ...change }))).toBe(first)
  }
})
