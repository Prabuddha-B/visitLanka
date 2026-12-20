import { decode, empty, type Trip } from './model'
import { lookup } from './places'

export const fileLimit = 256 * 1024
export function summary(trip: Trip) {
  const duration = trip.days.length
  const end = new Date(trip.start + 'T00:00:00Z')
  end.setUTCDate(end.getUTCDate() + duration - 1)
  return {
    start: trip.start,
    end: end.toISOString().split('T')[0],
    duration,
    stops: trip.days.reduce((total, d) => total + d.length, 0),
  }
}
export function tripFilename(name: string) {
  const slug = name
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
  return 'visitlanka-' + (slug || 'journey') + '.json'
}
export function serializeTrip(trip: Trip) {
  return JSON.stringify({ version: 1, trip }, null, 2)
}
function fields(value: unknown, keys: string[]) {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.keys(value).every((k) => keys.includes(k))
  )
}
export function parseTrip(text: string): Trip {
  if (new Blob([text]).size > fileLimit)
    throw Error('Choose a JSON file up to 256 KB.')
  let doc: unknown
  try {
    doc = JSON.parse(text)
  } catch {
    throw Error('This file is not valid JSON.')
  }
  if (
    !fields(doc, ['version', 'trip']) ||
    !doc ||
    typeof doc !== 'object' ||
    !('version' in doc) ||
    doc.version !== 1 ||
    !('trip' in doc)
  )
    throw Error('Choose a VisitLanka trip document, version 1.')
  const trip = decode(JSON.stringify({ ...empty, trip: doc.trip })).trip
  if (
    !trip ||
    !fields(trip, ['name', 'start', 'days']) ||
    typeof trip.start !== 'string' ||
    trip.start.startsWith('0000') ||
    new Date(trip.start + 'T00:00:00Z').toISOString().slice(0, 10) !==
      trip.start
  )
    throw Error('Invalid trip or start date.')
  for (const stop of trip.days.flat()) {
    if (!fields(stop, ['id', 'note', 'minutes', 'arrival']))
      throw Error('Invalid stop fields.')
    if (!lookup.has(stop.id))
      throw Error('The file contains an unknown destination.')
  }
  return trip
}
export async function readTrip(file: File) {
  if (file.size > fileLimit) throw Error('Choose a JSON file up to 256 KB.')
  const bytes = await file.arrayBuffer()
  return parseTrip(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
}
