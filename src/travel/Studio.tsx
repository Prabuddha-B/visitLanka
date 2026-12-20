import { StopWeather, WeatherCredit } from './Weather'
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  Plus,
  Check,
  Heart,
  CalendarDays,
  MapPin,
  Search,
  Pencil,
  Trash2,
  Ellipsis,
  GripVertical,
  ArrowUp,
  ArrowDown,
  NotebookPen,
  Clock3,
  Hourglass,
  Route,
  Map,
} from 'lucide-react'
import { actions, dateAt, store, type Trip, type Stop } from './model'
import { places, lookup, photo } from './places'
import './studio.css'

const desktopMap = window.matchMedia('(min-width: 1101px)')
type TripMapProps = React.ComponentProps<typeof import('./TripMap').TripMap>
const TripMap = lazy<React.ComponentType<TripMapProps>>(async () => {
  try {
    return { default: (await import('./TripMap')).TripMap }
  } catch {
    return {
      default: () => (
        <section className="glass atlas" role="alert">
          <p className="offline">Map unavailable. Reload to retry.</p>
        </section>
      ),
    }
  }
})

type Props = {
  trip: Trip
  saved: string[]
  day: number
  choose: (day: number) => void
  add: (id: string) => void
  message: string
  say: (msg: string) => void
  edit: () => void
  erase: () => void
  temporary: boolean
  exports: ReactNode
}
const tabs = ['Places', 'Itinerary', 'Map'] as const
const icons = [Heart, Route, Map]
type Tab = (typeof tabs)[number]
const nameOf = (id: string) => lookup.get(id)?.name ?? id

function Library({
  saved,
  stops,
  add,
}: {
  saved: string[]
  stops: Stop[]
  add: Props['add']
}) {
  const [all, browse] = useState(false),
    [query, filter] = useState('')
  const showAll = all || !saved.length || !!query.trim()
  const choices = (showAll ? places.map((p) => p.id) : saved).filter((id) =>
    (nameOf(id) + ' ' + lookup.get(id)?.country)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  return (
    <aside className="glass places">
      <div className="panelHead">
        <Heart />
        <h2>{showAll ? 'All places' : 'Saved places'}</h2>
        <b>{choices.length}</b>
      </div>
      <label className="find">
        <Search />
        <input
          type="search"
          aria-label="Find a place"
          placeholder="Find a place"
          value={query}
          onChange={(e) => filter(e.target.value)}
        />
      </label>
      <div className="shelf">
        {choices.map((id) => {
          const p = lookup.get(id),
            has = stops.some((s) => s.id === id)
          return (
            <button
              className="destination"
              key={id}
              disabled={!p || has}
              data-added={has}
              aria-label={(has ? 'Already added ' : 'Add ') + nameOf(id)}
              onClick={() => add(id)}
            >
              {p && (
                <img loading="lazy" decoding="async" src={photo(p)} alt="" />
              )}
              <span>
                {nameOf(id)}
                <em>{p?.country ?? 'Unavailable'}</em>
              </span>
              {has ? <Check /> : <Plus />}
            </button>
          )
        })}
        {!choices.length && <p>No matches. Try another place.</p>}
      </div>
      {saved.length > 0 && (
        <button
          className="browse"
          onClick={() => {
            filter('')
            browse(!showAll)
          }}
        >
          {showAll ? 'Show saved places' : 'Browse all destinations'}{' '}
          <span>→</span>
        </button>
      )}
    </aside>
  )
}

function Visit({
  stop,
  index,
  trip,
  day,
  say,
  active,
  select,
  drop,
}: Pick<Props, 'trip' | 'day' | 'say'> & {
  stop: Stop
  index: number
  active: boolean
  select: () => void
  drop: (id: string) => void
}) {
  const { id, note, arrival, minutes } = stop,
    p = lookup.get(id),
    name = nameOf(id)
  const [open, toggle] = useState(false),
    [over, hover] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  function change(
    opts: Omit<Parameters<typeof actions.edit>[0], 'day' | 'id'>,
  ) {
    store.dispatch(actions.edit({ id, day, ...opts }))
    if (opts.shift || opts.move !== undefined || opts.remove) {
      toggle(false)
      const position = index + (opts.shift ?? 0)
      say(
        name +
          (opts.remove
            ? ' removed'
            : opts.move !== undefined
              ? ' moved to Day ' + (opts.move + 1)
              : ' moved to position ' + (position + 1)),
      )
      requestAnimationFrame(() => {
        if (trigger.current) trigger.current.focus()
        else
          document
            .querySelector<HTMLButtonElement>('.dayStrip [aria-pressed=true]')
            ?.focus()
      })
    }
  }
  return (
    <li
      data-stop={id}
      className={(active ? 'selected ' : '') + (over ? 'over' : '')}
      onClick={select}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('application/x-visit')) {
          e.preventDefault()
          hover(true)
        }
      }}
      onDragLeave={() => hover(false)}
      onDrop={(e) => {
        e.preventDefault()
        hover(false)
        drop(e.dataTransfer.getData('application/x-visit'))
      }}
    >
      <b className="number">{index + 1}</b>
      <div className="visit">
        <div className="scene">
          <StopWeather id={id} start={trip.start} day={day} />
          {p && (
            <img
              loading="lazy"
              decoding="async"
              src={photo(p)}
              alt=""
              draggable={false}
            />
          )}
          <button
            className="selectVisit"
            aria-pressed={active}
            aria-label={'Highlight ' + name}
          >
            <span>{p?.country}</span>
            {name}
          </button>
          <span
            draggable
            className="grip"
            title="Drag to reorder"
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = 'move'
              e.dataTransfer.setData('application/x-visit', id)
            }}
          >
            <GripVertical />
          </span>
          <div
            className="options"
            onClick={(e) => e.stopPropagation()}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) toggle(false)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                toggle(false)
                trigger.current?.focus()
              }
            }}
          >
            <button
              ref={trigger}
              aria-label={'Actions for ' + name}
              aria-expanded={open}
              onClick={() => toggle(!open)}
            >
              <Ellipsis />
            </button>
            {open && (
              <div className="actionList">
                <button disabled={!index} onClick={() => change({ shift: -1 })}>
                  <ArrowUp />
                  Move up
                </button>
                <button
                  disabled={index === trip.days[day].length - 1}
                  onClick={() => change({ shift: 1 })}
                >
                  <ArrowDown />
                  Move down
                </button>
                {trip.days.length > 1 && (
                  <select
                    aria-label={'Move ' + name + ' to day'}
                    value=""
                    onChange={(e) => change({ move: Number(e.target.value) })}
                  >
                    <option disabled value="">
                      Move to…
                    </option>
                    {trip.days.map(
                      (d, j) =>
                        j !== day && (
                          <option
                            disabled={d.some((s) => s.id === id)}
                            key={j}
                            value={j}
                          >
                            Day {j + 1}
                          </option>
                        ),
                    )}
                  </select>
                )}
                <button onClick={() => change({ remove: true })}>
                  <Trash2 />
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="visitFields">
          <label>
            <Clock3 />
            Arrival
            <input
              type="time"
              aria-label={'Arrival at ' + name}
              value={arrival ?? ''}
              onChange={(e) => change({ arrival: e.target.value })}
            />
          </label>
          <label>
            <Hourglass />
            Duration (min)
            <input
              type="number"
              aria-label={'Minutes at ' + name}
              min={1}
              max={1440}
              placeholder="—"
              value={minutes ?? ''}
              onChange={(e) =>
                change({
                  minutes: e.target.value ? e.target.valueAsNumber : undefined,
                })
              }
            />
          </label>
          <label>
            <NotebookPen />
            <input
              aria-label={'Note for ' + id}
              placeholder="Add a personal note…"
              maxLength={240}
              value={note}
              onChange={(e) => change({ note: e.target.value })}
            />
          </label>
        </div>
      </div>
    </li>
  )
}

export function Studio({
  trip,
  saved,
  day,
  choose,
  add,
  message,
  say,
  edit,
  erase,
  temporary,
  exports,
}: Props) {
  const [tab, setTab] = useState<Tab>('Itinerary'),
    [selected, select] = useState('')
  const [mapNeeded, enableMap] = useState(desktopMap.matches)
  useEffect(() => {
    if (mapNeeded) return
    if (tab === 'Map' || desktopMap.matches) {
      enableMap(true)
      return
    }
    const enable = () => enableMap(true)
    desktopMap.addEventListener('change', enable)
    return () => desktopMap.removeEventListener('change', enable)
  }, [mapNeeded, tab])
  const stops = trip.days[day],
    list = useRef<HTMLOListElement>(null)
  const suggestions = [...new Set([...saved, 'ella', 'galle', 'mirissa-beach'])]
    .filter((id) => lookup.has(id))
    .slice(0, 3)
  const highlight = useCallback((id: string) => {
    select(id)
    if (document.querySelector('.atlas.expanded')) return
    setTab('Itinerary')
    requestAnimationFrame(() => {
      const card = Array.from(list.current?.children ?? []).find(
        (el) => el.getAttribute('data-stop') === id,
      )
      card?.scrollIntoView({ block: 'nearest' })
      if (
        !document.activeElement?.getClientRects().length ||
        document.activeElement === document.body
      )
        card
          ?.querySelector<HTMLButtonElement>('.selectVisit')
          ?.focus({ preventScroll: true })
    })
  }, [])
  function insert(id: string) {
    add(id)
    highlight(id)
  }
  return (
    <>
      <header className="panorama">
        <div>
          <small>Travel Studio</small>
          <h1 data-long={trip.name.length > 28}>{trip.name}</h1>
          <div className="summary">
            <CalendarDays />
            {dateAt(trip.start, 0).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}{' '}
            · {trip.days.length} {trip.days.length === 1 ? 'day' : 'days'}{' '}
            <MapPin />
            {trip.days.flat().length} stops
            {!temporary && <span> · Saved on this device</span>}
          </div>
        </div>
        <div>
          <button aria-label="Edit trip" onClick={edit}>
            <Pencil />
            <span>Edit trip</span>
          </button>
          {exports}
          <button aria-label="Delete trip" onClick={erase}>
            <Trash2 />
          </button>
        </div>
      </header>
      <nav className="views" aria-label="Studio views">
        {tabs.map((t, i) => {
          const Icon = icons[i]
          return (
            <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>
              <Icon />
              {t}
            </button>
          )
        })}
      </nav>
      <div className="studioGrid" data-tab={tab}>
        <Library saved={saved} stops={stops} add={insert} />
        <section className="glass itinerary">
          <div className="panelHead">
            <Route />
            <h2>Itinerary</h2>
            <time>
              {dateAt(trip.start, day).toLocaleDateString('en-GB', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </time>
          </div>
          <div className="dayStrip">
            {trip.days.map((_, i) => (
              <button
                key={i}
                aria-pressed={day === i}
                onClick={() => {
                  select('')
                  choose(i)
                }}
              >
                Day {i + 1}
              </button>
            ))}
          </div>
          <ol key={day} ref={list} className="timeline">
            {stops.map((stop, index) => (
              <Visit
                key={stop.id}
                {...{ trip, day, stop, index, say }}
                active={selected === stop.id}
                select={() => select(stop.id)}
                drop={(id) => {
                  const from = stops.findIndex((s) => s.id === id)
                  if (from < 0 || from === index) return
                  store.dispatch(actions.edit({ day, id, shift: index - from }))
                  say(nameOf(id) + ' moved to position ' + (index + 1))
                  highlight(id)
                }}
              />
            ))}
            {!stops.length && (
              <li className="suggestions">
                <h3>Where will you go first?</h3>
                <p>Choose a starting point for Day {day + 1}.</p>
                {suggestions.map((id) => (
                  <button key={id} onClick={() => insert(id)}>
                    <img decoding="async" alt="" src={photo(lookup.get(id)!)} />
                    <span>{nameOf(id)}</span>
                    <Plus />
                  </button>
                ))}
              </li>
            )}
            <li>
              <button
                className="addPlace"
                onClick={() => {
                  setTab('Places')
                  requestAnimationFrame(() =>
                    document
                      .querySelector<HTMLInputElement>('.places input')
                      ?.focus(),
                  )
                }}
              >
                <Plus />
                Add a place
              </button>
            </li>
          </ol>
        </section>
        {mapNeeded && (
          <Suspense
            fallback={
              <section className="glass atlas" aria-busy="true">
                <p className="offline">Loading map&hellip;</p>
              </section>
            }
          >
            <TripMap
              order={JSON.stringify(stops.map((s) => s.id))}
              selected={selected}
              pick={highlight}
            />
          </Suspense>
        )}
      </div>
      {stops.length > 0 && <WeatherCredit />}
      <div className="sr-only" role="status">
        {message}
      </div>
    </>
  )
}
