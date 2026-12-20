import { useEffect, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { Plus, CalendarDays } from 'lucide-react'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import '../styles/main.css'
import { actions, store, dateAt, type Trip } from './model'
import { ExportTools } from './ExportTools'
import { Studio } from './Studio'
import { lookup, photo } from './places'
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
    [message, say] = useState('')

  const [imported, setImported] = useState('')
  useEffect(() => {
    if (!imported) return
    const timer = setTimeout(() => setImported(''), 5500)
    return () => clearTimeout(timer)
  }, [imported])
  const exports = (
    <ExportTools
      trip={trip}
      onImport={(name) => {
        choose(0)
        say('')
        setImported(name)
      }}
    />
  )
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
  return (
    <>
      <header className="plannerNav">
        <Logo />
        <a href="index.html">Explore</a>
        <ThemeToggle />
      </header>
      <Notice />
      {imported && (
        <div className="tripToast" role="status">
          Imported {imported}
          <button
            onClick={() => setImported('')}
            aria-label="Dismiss notification"
          >
            &times;
          </button>
        </div>
      )}
      <main className={trip ? 'vl planner studio' : 'vl planner'}>
        {!trip ? (
          <div className="start">
            <div className="scenic">
              <img
                src="images/travel/planner-hero.jpg"
                alt="Winding road through the hills"
              />
            </div>
            <div className="newTrip">
              <Setup trip={null} done={() => choose(0)} />
              {exports}
            </div>
          </div>
        ) : (
          <>
            <Studio
              exports={exports}
              trip={trip}
              saved={saved}
              day={day}
              choose={(i) => {
                choose(i)
                say('')
              }}
              add={(id) => add(id, day)}
              message={message}
              say={say}
              edit={() => edit(true)}
              erase={() => {
                if (
                  confirm('Delete "' + trip.name + '"? Saved places will stay.')
                ) {
                  send(actions.erase())
                  choose(0)
                  say('')
                }
              }}
              temporary={!!status}
            />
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
