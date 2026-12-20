import {
  createSlice,
  configureStore,
  type PayloadAction,
} from '@reduxjs/toolkit'
// Optional fields keep existing v1 stops valid without rewriting storage.
export type Stop = {
  id: string
  note: string
  arrival?: string
  minutes?: number
}
function validTiming(s: Pick<Stop, 'arrival' | 'minutes'>) {
  return (
    (s.arrival === undefined ||
      s.arrival === '' ||
      (/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s.arrival) &&
        typeof s.arrival === 'string')) &&
    (s.minutes === undefined ||
      (Number.isInteger(s.minutes) && s.minutes >= 1 && s.minutes <= 1440))
  )
}
export type Trip = { name: string; start: string; days: Stop[][] }
export type Plan = { version: 1; saved: string[]; trip: Trip | null }
export const empty: Plan = { version: 1, saved: [], trip: null }
export function dateAt(start: string, index: number) {
  const date = new Date(start + 'T12:00:00')
  date.setDate(date.getDate() + index)
  return date
}
export function validStart(value: unknown): value is string {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d\d-\d\d$/.test(value) ||
    value.startsWith('0000')
  )
    return false
  const date = new Date(value + 'T00:00:00Z')
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value
}
function validDay(day: Stop[]) {
  return (
    Array.isArray(day) &&
    day.every(
      (s) =>
        s &&
        typeof s.id === 'string' &&
        s.id &&
        typeof s.note === 'string' &&
        s.note.length <= 240 &&
        validTiming(s),
    ) &&
    new Set(day.map((s) => s.id)).size === day.length
  )
}
export function decode(raw: string | null): Plan {
  if (raw === null) return empty
  const data = JSON.parse(raw)
  const t = data?.trip
  if (
    data?.version !== 1 ||
    !Array.isArray(data.saved) ||
    !data.saved.every((id: unknown) => typeof id === 'string' && id) ||
    new Set(data.saved).size !== data.saved.length
  )
    throw Error('Invalid collection')
  if (
    t !== null &&
    (!t ||
      typeof t.name !== 'string' ||
      !t.name.trim() ||
      t.name.length > 60 ||
      !validStart(t.start) ||
      !Array.isArray(t.days) ||
      t.days.length < 1 ||
      t.days.length > 7 ||
      !t.days.every(validDay))
  )
    throw Error('Invalid itinerary')
  return data
}
const slice = createSlice({
  name: 'planner',
  initialState: empty,
  reducers: {
    restore: (_, a: PayloadAction<Plan>) => a.payload,
    toggle(s, { payload: id }: PayloadAction<string>) {
      const i = s.saved.indexOf(id)
      if (i < 0) s.saved.push(id)
      else s.saved.splice(i, 1)
    },
    setup(
      s,
      {
        payload: p,
      }: PayloadAction<{ name: string; start: string; count: number }>,
    ) {
      const days = s.trip?.days ?? []
      if (
        days.slice(p.count).some((d) => d.length) ||
        !Number.isInteger(p.count) ||
        !validStart(p.start) ||
        p.name.trim().length > 60 ||
        p.count < 1 ||
        p.count > 7 ||
        !p.name.trim()
      )
        return
      s.trip = {
        name: p.name.trim(),
        start: p.start,
        days: Array.from({ length: p.count }, (_, i) => days[i] ?? []),
      }
    },
    add(
      s,
      { payload: { day, id } }: PayloadAction<{ day: number; id: string }>,
    ) {
      const list = s.trip?.days[day]
      if (list && !list.some((x) => x.id === id)) list.push({ id, note: '' })
    },
    edit(
      s,
      {
        payload: p,
      }: PayloadAction<{
        day: number
        id: string
        move?: number
        shift?: number
        arrival?: string
        minutes?: number
        note?: string
        remove?: boolean
      }>,
    ) {
      const list = s.trip?.days[p.day]
      if (!list) return
      const i = list.findIndex((x) => x.id === p.id)
      if (i < 0) return
      if (p.remove) list.splice(i, 1)
      else if (p.note !== undefined) list[i].note = p.note.slice(0, 240)
      else if ('arrival' in p || 'minutes' in p) {
        if (!validTiming(p)) return
        if ('arrival' in p) list[i].arrival = p.arrival
        if ('minutes' in p) list[i].minutes = p.minutes
      } else if (p.shift) {
        const j = i + p.shift
        if (j >= 0 && j < list.length) list.splice(j, 0, list.splice(i, 1)[0])
      } else if (p.move !== undefined) {
        const dest = s.trip?.days[p.move]
        if (dest && !dest.some((x) => x.id === p.id))
          dest.push(list.splice(i, 1)[0])
      }
    },
    erase(s) {
      s.trip = null
    },
  },
})
export const actions = slice.actions
export const reducer = slice.reducer
export const store = configureStore({ reducer })
