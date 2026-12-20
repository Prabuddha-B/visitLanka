import { store, actions, empty, decode, type Trip } from './model'
import { useSyncExternalStore } from 'react'
const key = 'visitlanka:planner:v1'
let status = '',
  restoring = false
const listeners = new Set<() => void>()
function notify(value: string) {
  status = value
  listeners.forEach((fn) => fn())
}
export function useStatus() {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
    () => status,
  )
}
function load() {
  if (status) return
  let raw
  try {
    raw = localStorage.getItem(key)
  } catch {
    notify('temporary')
    return
  }
  restoring = true
  try {
    store.dispatch(actions.restore(decode(raw)))
  } catch {
    notify('invalid')
  } finally {
    restoring = false
  }
}
load()
let previous = store.getState()
store.subscribe(() => {
  const state = store.getState()
  if (previous === state) return
  previous = state
  if (restoring || status === 'invalid') return
  try {
    localStorage.setItem(key, JSON.stringify(state))
    if (status) notify('')
  } catch {
    notify('temporary')
  }
})
window.addEventListener('pageshow', (e) => {
  if (e.persisted) load()
})
window.addEventListener('storage', (e) => {
  if (e.key === key || e.key === null) load()
})
export function reset() {
  if (!confirm('Reset saved places and the itinerary on this device?')) return
  try {
    localStorage.removeItem(key)
    notify('')
    store.dispatch(actions.restore(empty))
  } catch {
    notify('temporary')
  }
}

// Commit to storage first so a failed import cannot replace the active trip.
export function importTrip(trip: Trip) {
  if (status === 'invalid')
    throw Error('Resolve unreadable saved data before importing.')
  const next = { ...store.getState(), trip }
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    throw Error(
      'Could not save this trip on this device. Your trip was not changed.',
    )
  }
  restoring = true
  try {
    store.dispatch(actions.restore(next))
  } finally {
    restoring = false
  }
  if (status) notify('')
}
