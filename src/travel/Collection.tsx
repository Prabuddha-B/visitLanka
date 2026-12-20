import { WeatherPanel } from './Weather'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useSelector } from 'react-redux'
import { Heart, X, ArrowUpRight, Plus, Clock3 } from 'lucide-react'
import { createPortal } from 'react-dom'
import { store, actions, type Plan } from './model'
import { lookup, photo, type Place } from './places'
import { useStatus, reset } from './storage'
import './travel.css'

export const usePlan = useSelector.withTypes<Plan>()
export function Notice() {
  const status = useStatus()
  return status ? (
    <div className="vl-warning" role="alert">
      {status === 'invalid' ? (
        <>
          Saved data is unreadable. Changes are temporary.{' '}
          <button onClick={reset}>Reset data</button>
        </>
      ) : (
        'Changes may be lost on reload.'
      )}
    </div>
  ) : null
}
export function Sheet({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  function dismiss() {
    const dialog = ref.current!
    if (dialog.classList.contains('leaving')) return
    dialog.classList.add('leaving')
    Promise.allSettled(dialog.getAnimations().map((a) => a.finished)).then(
      close,
    )
  }
  useLayoutEffect(() => {
    const d = ref.current!
    d.showModal()
    // A scrollable section may lose focus when the drawer finishes sizing.
    d.querySelector<HTMLButtonElement>('.close')?.focus({ preventScroll: true })
    return () => d.close()
  }, [])
  return createPortal(
    <dialog
      className="vl sheet"
      data-lenis-prevent=""
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        dismiss()
      }}
      onClick={(e) => {
        if (e.target === ref.current) dismiss()
      }}
    >
      <section>
        <button className="round close" aria-label="Close" onClick={dismiss}>
          <X />
        </button>
        {children}
        <Notice />
      </section>
    </dialog>,
    document.body,
  )
}
export function Save({
  place,
  label = false,
}: {
  place: Place
  label?: boolean
}) {
  const saved = usePlan((s) => s.saved.includes(place.id))
  return (
    <button
      className={label ? 'pill' : 'round'}
      aria-pressed={saved}
      aria-label={'Save ' + place.name}
      onClick={() => store.dispatch(actions.toggle(place.id))}
    >
      <Heart fill={saved ? 'currentColor' : 'none'} />
      {label && (saved ? 'Saved' : 'Save')}
    </button>
  )
}
function Clock({ place }: { place: Place }) {
  const [now, tick] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => tick(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="flex items-center gap-2">
      <Clock3 />
      Local time{' '}
      {now.toLocaleTimeString('en-GB', {
        timeZone: place.timeZone,
        hour: '2-digit',
        minute: '2-digit',
      })}
    </div>
  )
}
function Details({ place }: { place: Place }) {
  const portrait = ['kandy', 'galle'].includes(place.id)
  return (
    <>
      <img
        className="cover"
        alt={place.name}
        src={portrait ? 'images/travel/' + place.id + '.jpg' : photo(place)}
      />
      <div className="pad">
        <small>{place.country}</small>
        <h2>{place.name}</h2>
        <Clock place={place} />
        <WeatherPanel id={place.id} />
        <p>{place.description}</p>
        <div className="tip">
          <small>Travel tip</small>
          <p>{place.travelTip}</p>
        </div>
      </div>
      <div className="dock">
        <Save place={place} label />
        <a
          className="pill primary"
          href={'planner.html?add=' + encodeURIComponent(place.id)}
        >
          <Plus />
          Add to trip
        </a>
      </div>
    </>
  )
}
export function CardTools({
  place,
  open,
  set,
}: {
  place: Place
  open: boolean
  set: (open: boolean) => void
}) {
  return (
    <div className="vl cardTools">
      <button
        className="inspect"
        aria-label={'Explore ' + place.name}
        onClick={() => set(true)}
      >
        View details <ArrowUpRight />
      </button>
      <Save place={place} />
      {open && (
        <Sheet title={place.name} close={() => set(false)}>
          <Details place={place} />
        </Sheet>
      )}
    </div>
  )
}
export function Saved({ explore }: { explore: () => void }) {
  const ids = usePlan((s) => s.saved)
  const [open, set] = useState(false)
  const [detail, show] = useState<Place>()
  const list = useRef<HTMLDivElement>(null)
  const previous = useRef('')
  useLayoutEffect(() => {
    if (!open) return
    if (detail) previous.current = detail.id
    else if (previous.current) {
      const row = Array.from(
        list.current?.querySelectorAll<HTMLButtonElement>('[data-place]') ?? [],
      ).find((b) => b.dataset.place === previous.current)
      ;(row ?? list.current?.querySelector<HTMLElement>('a,button'))?.focus()
      previous.current = ''
    }
  }, [detail, open])
  const [undo, remember] = useState('')
  useEffect(() => {
    if (!undo) return
    const timer = setTimeout(() => {
      const dock = list.current?.querySelector('.dock')
      if (dock?.querySelector('button') === document.activeElement)
        dock?.querySelector<HTMLElement>('.primary')?.focus()
      remember('')
    }, 6500)
    return () => clearTimeout(timer)
  }, [undo])
  return (
    <>
      <button
        className="vl-saved navRound"
        aria-haspopup="dialog"
        aria-label={'Saved places, ' + ids.length}
        onClick={() => set(true)}
      >
        <Heart key={ids.length} size={22} fill="none" />
        {ids.length > 0 && (
          <b aria-live="polite" key={'count' + ids.length}>
            {ids.length}
          </b>
        )}
      </button>
      {open && (
        <Sheet
          title={detail?.name ?? 'Saved places'}
          close={() => {
            set(false)
            previous.current = ''
            show(undefined)
          }}
        >
          {detail ? (
            <div className="sheetPage" key="detail">
              <button
                autoFocus
                className="back"
                onClick={() => show(undefined)}
              >
                ← Saved
              </button>
              <Details place={detail} />
            </div>
          ) : (
            <div ref={list} key="list" className="sheetPage">
              <div className="pad">
                <small>Your collection</small>
                <h2>Saved places</h2>
                <p>{ids.length} saved · On this device</p>
                {ids.map((id) => {
                  const p = lookup.get(id)
                  return (
                    <div className="savedRow" key={id}>
                      <button
                        data-place={id}
                        disabled={!p}
                        onClick={() => show(p)}
                      >
                        {p && (
                          <img
                            loading="lazy"
                            decoding="async"
                            src={photo(p)}
                            alt=""
                          />
                        )}
                        <span>
                          {p?.country ?? 'Unavailable'}
                          <strong>{p?.name ?? id}</strong>
                        </span>
                      </button>
                      <button
                        className="round"
                        aria-label={'Remove ' + id}
                        onClick={async (e) => {
                          const row = e.currentTarget.closest('.savedRow')!
                          if (row.classList.contains('removing')) return
                          row.classList.add('removing')
                          await Promise.allSettled(
                            row.getAnimations().map((a) => a.finished),
                          )
                          if (store.getState().saved.includes(id)) {
                            remember(id)
                            store.dispatch(actions.toggle(id))
                          }
                        }}
                      >
                        <Heart fill="currentColor" />
                      </button>
                    </div>
                  )
                })}
                {!ids.length && (
                  <div className="emptySaved">
                    <Heart />
                    <h3>Where to next?</h3>
                    <p>Tap the heart on a destination to keep it here.</p>
                  </div>
                )}
              </div>
              <div className="dock">
                {undo && !ids.includes(undo) && (
                  <button
                    autoFocus
                    key={undo}
                    className="pill"
                    onClick={() => {
                      store.dispatch(actions.toggle(undo))
                      remember('')
                      requestAnimationFrame(() =>
                        list.current
                          ?.querySelector<HTMLButtonElement>('.savedRow button')
                          ?.focus(),
                      )
                    }}
                  >
                    Removed · Undo
                  </button>
                )}
                {ids.length ? (
                  <a className="pill primary" href="planner.html">
                    Plan a trip <ArrowUpRight />
                  </a>
                ) : (
                  <button
                    className="pill primary"
                    onClick={() => {
                      set(false)
                      explore()
                    }}
                  >
                    Explore destinations <ArrowUpRight />
                  </button>
                )}
              </div>
            </div>
          )}
        </Sheet>
      )}
    </>
  )
}
