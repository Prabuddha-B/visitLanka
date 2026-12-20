import { useState, useRef, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  Check,
  CalendarDays,
  Search,
} from 'lucide-react'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import '../styles/main.css'
import { actions, store, dateAt, type Trip } from './model'
import { lookup, places, photo } from './places'
import { Sheet, Notice, usePlan } from './Collection'
import { useStatus } from './storage'
const send = store.dispatch
const incoming = new URLSearchParams(location.search).get('add') || ''
const requested = lookup.get(incoming)
function Setup({ trip, done }: { trip: Trip | null; done: () => void }) {
  const [error, setError] = useState<{ field: string; msg: string }>()
  function validation(field: string) {
    return error?.field === field
      ? {
          'aria-invalid': true,
          'aria-describedby': 'trip-error',
          onChange: () => setError(undefined),
        }
      : {}
  }
  const today = new Date()
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name')).trim(),
      count = Number(data.get('count')),
      start = String(data.get('start'))
    function fail(field: string, msg: string) {
      setError({ field, msg })
      ;(form.elements.namedItem(field) as HTMLElement).focus()
    }
    if (!name) return fail('name', 'Give your trip a name.')
    if (!start) return fail('start', 'Choose your first day.')
    if (!/^\d{4}-/.test(start) || !Number.isFinite(+dateAt(start, 0)))
      return fail('start', 'Enter a valid date with a four-digit year.')
    const blocked =
      trip?.days.findIndex((d, i) => i >= count && d.length > 0) ?? -1
    if (blocked >= 0)
      return fail(
        'count',
        'Move or remove the stops on Day ' + (blocked + 1) + ' first.',
      )
    send(actions.setup({ name, start, count }))
    done()
  }
  return (
    <form className="pad" onSubmit={submit} noValidate>
      <small>Travel notebook</small>
      <h2>{trip ? 'Edit trip' : 'Plan a trip'}</h2>
      {requested && !trip && (
        <p>Choose a day for {requested.name} after creating your trip.</p>
      )}
      <label>
        Trip name
        <input
          name="name"
          required
          {...validation('name')}
          maxLength={60}
          placeholder="Hills to coast"
          defaultValue={trip?.name}
        />
      </label>
      <div className="fields">
        <label>
          Start date
          <input
            name="start"
            required
            {...validation('start')}
            type="date"
            defaultValue={
              trip?.start ??
              [
                today.getFullYear(),
                String(today.getMonth() + 1).padStart(2, '0'),
                String(today.getDate()).padStart(2, '0'),
              ].join('-')
            }
          />
        </label>
        <label>
          Duration
          <select
            name="count"
            required
            {...validation('count')}
            defaultValue={trip?.days.length ?? 2}
          >
            {Array.from({ length: 7 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1} {i ? 'days' : 'day'}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && (
        <p role="alert" id="trip-error">
          {error.msg}
        </p>
      )}
      <button className="pill primary">
        {trip ? 'Save changes' : 'Create trip'} <CalendarDays />
      </button>
    </form>
  )
}
function Planner() {
  const { trip, saved } = usePlan((s) => s)
  const status = useStatus()
  const [index, choose] = useState(0),
    [editing, edit] = useState(false),
    [pending, pick] = useState(requested),
    [query, filter] = useState(''),
    [all, browse] = useState(false),
    [message, say] = useState('')
  const library = useRef<HTMLElement>(null)
  const day = Math.min(index, (trip?.days.length ?? 1) - 1)
  function dismiss() {
    history.replaceState(null, '', 'planner.html')
    pick(undefined)
  }
  function add(id: string, to: number) {
    if (trip?.days[to].some((s) => s.id === id)) {
      say('Already on Day ' + (to + 1))
      return
    }
    send(actions.add({ day: to, id }))
    choose(to)
    say(lookup.get(id)?.name + ' added to Day ' + (to + 1))
    dismiss()
  }
  const choices =
    all || !saved.length || query ? places.map((p) => p.id) : saved
  return (
    <>
      <header className="plannerNav">
        <Logo />
        <a href="index.html">Explore</a>
        <ThemeToggle />
      </header>
      <Notice />
      <main className="vl planner">
        {!trip ? (
          <div className="start">
            <div className="scenic">
              <img
                src="images/travel/planner-hero.jpg"
                alt="Winding road through the hills"
              />
            </div>
            <Setup trip={null} done={() => choose(0)} />
          </div>
        ) : (
          <>
            <div className="tripHead">
              <div>
                <small>
                  My journey　 /　 {trip.days.length}{' '}
                  {trip.days.length === 1 ? 'day' : 'days'}
                </small>
                <h1>{trip.name}</h1>
                <p>
                  {dateAt(trip.start, 0).toLocaleDateString('en-GB', {
                    dateStyle: 'medium',
                  })}{' '}
                  · {trip.days.flat().length} stops{' '}
                  {status ? '' : ' · Saved on this device'}
                </p>
              </div>
              <div className="tools">
                <button className="pill" onClick={() => edit(true)}>
                  Edit trip
                </button>
                <button
                  className="round"
                  aria-label="Delete trip"
                  onClick={() => {
                    if (
                      confirm(
                        'Delete “' + trip.name + '”? Saved places will stay.',
                      )
                    ) {
                      send(actions.erase())
                      say('')
                    }
                  }}
                >
                  <Trash2 />
                </button>
              </div>
            </div>
            <div className="workspace">
              <aside ref={library} className="library">
                <small>Destination library</small>
                <h3>
                  {all || !saved.length || query
                    ? 'All places'
                    : 'Saved places'}
                </h3>
                <label className="find">
                  <Search />
                  <input
                    placeholder="Find a place"
                    aria-label="Find a place"
                    type="search"
                    value={query}
                    onChange={(e) => filter(e.target.value)}
                  />
                </label>
                <button
                  className="switcher"
                  disabled={!saved.length}
                  onClick={() => {
                    filter('')
                    browse(!all)
                  }}
                >
                  {saved.length
                    ? all
                      ? 'Show saved places'
                      : 'Browse all destinations'
                    : 'Choose a destination'}{' '}
                  →
                </button>
                <div className="choices">
                  {choices
                    .filter((id) =>
                      [lookup.get(id)?.name ?? id, lookup.get(id)?.country]
                        .join(' ')
                        .toLowerCase()
                        .includes(query.trim().toLowerCase()),
                    )
                    .map((id) => {
                      const p = lookup.get(id)
                      const has = trip.days[day].some((x) => x.id === id)
                      return (
                        <button
                          key={id}
                          disabled={!p || has}
                          className="choice"
                          onClick={() => add(id, day)}
                        >
                          {p && <img alt="" src={photo(p)} />}
                          <span>
                            {p?.name ?? id}
                            <em>{p?.country ?? 'Unavailable'}</em>
                          </span>
                          {has ? <Check /> : <Plus />}
                        </button>
                      )
                    })}
                </div>
              </aside>
              <section className="schedule">
                <div className="days">
                  {trip.days.map((_, i) => (
                    <button
                      key={i}
                      className={'pill ' + (day === i ? 'primary' : '')}
                      aria-pressed={day === i}
                      onClick={() => {
                        choose(i)
                        say('')
                      }}
                    >
                      Day {i + 1}
                    </button>
                  ))}
                </div>
                <h2>
                  {dateAt(trip.start, day).toLocaleDateString('en-GB', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                  })}
                </h2>
                <div role="status">{message}</div>
                <ol>
                  {trip.days[day].map(({ id, note }, i, list) => {
                    const p = lookup.get(id)
                    function change(opts: {
                      move?: number
                      shift?: number
                      note?: string
                      remove?: boolean
                    }) {
                      if (
                        opts.move !== undefined &&
                        trip!.days[opts.move].some((s) => s.id === id)
                      ) {
                        say('Already on Day ' + (opts.move + 1))
                        return
                      }
                      send(actions.edit({ day, id, ...opts }))
                      if (opts.note === undefined)
                        say(
                          (p?.name ?? id) +
                            (opts.remove
                              ? ' removed'
                              : opts.move !== undefined
                                ? ' moved to Day ' + (opts.move + 1)
                                : ' moved to position ' +
                                  (i + 1 + (opts.shift ?? 0))),
                        )
                    }
                    return (
                      <li key={id}>
                        <b>{i + 1}</b>
                        {p && <img alt="" src={photo(p)} />}
                        <div className="stop">
                          <small>{p?.country ?? 'Unavailable'}</small>
                          <h3>{p?.name ?? id}</h3>
                          <input
                            aria-label={'Note for ' + id}
                            placeholder="Add a note…"
                            maxLength={240}
                            value={note}
                            onChange={(e) => change({ note: e.target.value })}
                          />
                        </div>
                        <div className="tools">
                          <button
                            aria-label={'Move up ' + id}
                            disabled={!i}
                            onClick={() => change({ shift: -1 })}
                          >
                            <ArrowUp />
                          </button>
                          <button
                            aria-label={'Move down ' + id}
                            disabled={i === list.length - 1}
                            onClick={() => change({ shift: 1 })}
                          >
                            <ArrowDown />
                          </button>
                          {trip.days.length > 1 && (
                            <select
                              aria-label={'Move ' + id}
                              value=""
                              onChange={(e) =>
                                change({ move: Number(e.target.value) })
                              }
                            >
                              <option value="" disabled>
                                Move to
                              </option>
                              {trip.days.map(
                                (_, j) =>
                                  j !== day && (
                                    <option key={j} value={j}>
                                      Day {j + 1}
                                    </option>
                                  ),
                              )}
                            </select>
                          )}
                          <button
                            aria-label={'Remove ' + id}
                            onClick={() => change({ remove: true })}
                          >
                            <Trash2 />
                          </button>
                        </div>
                      </li>
                    )
                  })}
                </ol>
                {!trip.days[day].length && (
                  <p>
                    Where will you go first? Choose a place for Day {day + 1}.
                  </p>
                )}
                <button
                  className="pill"
                  onClick={() => {
                    browse(true)
                    filter('')
                    library.current?.querySelector('input')?.focus()
                  }}
                >
                  <Plus /> Add a place
                </button>
              </section>
            </div>
            {editing && (
              <Sheet title="Edit trip" close={() => edit(false)}>
                <Setup
                  trip={trip}
                  done={() => {
                    edit(false)
                    choose(0)
                    say('')
                  }}
                />
              </Sheet>
            )}
            {pending && (
              <Sheet title="Choose a day" close={dismiss}>
                <div className="pad">
                  <small>Add to trip</small>
                  <h2>{pending.name}</h2>
                  {trip.days.map((d, i) => (
                    <button
                      className="choice"
                      disabled={d.some((x) => x.id === pending.id)}
                      key={i}
                      onClick={() => add(pending.id, i)}
                    >
                      Day {i + 1}{' '}
                      {d.some((x) => x.id === pending.id)
                        ? ' · Already added'
                        : '＋'}
                    </button>
                  ))}
                </div>
              </Sheet>
            )}
          </>
        )}
      </main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <Planner />
  </Provider>,
)
