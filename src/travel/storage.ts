import { store, actions, empty, decode } from './model'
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
