import { useLayoutEffect, useRef, useState } from 'react'
import {
  Heart,
  Landmark,
  Building2,
  Umbrella,
  SlidersHorizontal,
  X,
  MapPin,
} from 'lucide-react'
import {
  categories,
  countries,
  regions,
  type Discovery,
  type Filters,
  defaults,
} from './discovery'

const labels: Record<string, string> = {
  beach: 'Beaches',
  temple: 'Temples',
  city: 'Cities',
}
const symbols: Record<string, typeof Heart> = {
  beach: Umbrella,
  temple: Landmark,
  city: Building2,
}
type Change = (patch: Partial<Discovery>) => void
const reset: Filters = { categories: [], country: '', region: '', saved: false }
function Choices({
  value,
  change,
}: {
  value: Filters
  change: (patch: Partial<Filters>) => void
}) {
  return (
    <div className="choicesBar">
      <div role="group" aria-label="Categories">
        {categories.map((c) => {
          const Icon = symbols[c] ?? MapPin,
            active = value.categories.includes(c)
          return (
            <button
              key={c}
              aria-pressed={active}
              onClick={() =>
                change({
                  categories: active
                    ? value.categories.filter((x) => x !== c)
                    : [...value.categories, c],
                })
              }
            >
              <Icon />
              {labels[c] ?? c}
            </button>
          )
        })}
      </div>
      <select
        aria-label="Country"
        value={value.country}
        onChange={(e) => change({ country: e.target.value, region: '' })}
      >
        <option value="">All countries</option>
        {countries.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <select
        aria-label="Region"
        value={value.region}
        onChange={(e) => change({ region: e.target.value })}
      >
        <option value="">All regions</option>
        {regions(value.country).map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>
      <button
        aria-pressed={value.saved}
        onClick={() => change({ saved: !value.saved })}
      >
        <Heart fill={value.saved ? 'currentColor' : 'none'} />
        Saved only
      </button>
    </div>
  )
}
function FilterSheet({
  state,
  update,
  close,
}: {
  state: Discovery
  update: Change
  close: () => void
}) {
  const [draft, set] = useState<Filters>({
    categories: state.categories,
    country: state.country,
    region: state.region,
    saved: state.saved,
  })
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      className="filterSheet explorerUI"
      ref={ref}
      data-lenis-prevent=""
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
      aria-label="Destination filters"
    >
      <div>
        <div className="filterHeading">
          <h3>Filters</h3>
          <button aria-label="Close filters" onClick={close}>
            <X />
          </button>
        </div>
        <Choices
          value={draft}
          change={(patch) => set({ ...draft, ...patch })}
        />
        <div className="filterActions">
          <button onClick={() => set(reset)}>Reset</button>
          <button
            className="apply"
            onClick={() => {
              update(draft)
              close()
            }}
          >
            Apply filters
          </button>
        </div>
      </div>
    </dialog>
  )
}
export function DiscoveryControls({
  state,
  update,
  count,
}: {
  state: Discovery
  update: Change
  count: number
}) {
  const [editing, edit] = useState(false)
  function remove(patch: Partial<Discovery>) {
    update(patch)
    document.getElementById('results-heading')?.focus({ preventScroll: true })
  }
  const chips: [string, Partial<Discovery>][] = []
  if (state.query !== null)
    chips.push([state.query || 'Empty search', { query: null }])
  for (const c of state.categories)
    chips.push([
      labels[c] ?? c,
      { categories: state.categories.filter((x) => x !== c) },
    ])
  if (state.country) chips.push([state.country, { country: '', region: '' }])
  if (state.region) chips.push([state.region, { region: '' }])
  if (state.saved) chips.push(['Saved only', { saved: false }])
  return (
    <div className="explorerUI">
      <Choices value={state} change={update} />
      <div className="resultBar">
        <span role="status" id="search-status">
          {count} {count === 1 ? 'destination' : 'destinations'}
        </span>
        <button
          className="filterToggle"
          aria-haspopup="dialog"
          onClick={() => edit(true)}
        >
          <SlidersHorizontal />
          Filters
        </button>
        <select
          aria-label="Sort destinations"
          value={state.sort}
          onChange={(e) =>
            update({ sort: e.target.value as Discovery['sort'] })
          }
        >
          <option value="recommended">Recommended</option>
          <option value="az">Name A–Z</option>
          <option value="za">Name Z–A</option>
        </select>
        <button
          type="button"
          className="view-toggle"
          aria-label="Grid view"
          aria-pressed={state.view === 'grid'}
          title={state.view === 'grid' ? 'Switch to list view' : 'Switch to grid view'}
          onClick={() => update({ view: state.view === 'grid' ? 'list' : 'grid' })}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
            {[3, 14].map((y) => (
              <g key={y}>
                <rect className="bullet" x="3" y={y} width="7" height="7" rx="1.8"
                  style={{ transformOrigin: `4.5px ${y + 3.5}px` }} />
                <rect className="line" x="14" y={y} width="7" height="7" rx="1.8"
                  style={{ transformOrigin: `14px ${y + 3.5}px` }} />
              </g>
            ))}
            <g className="middle">
              <circle cx="4.5" cy="12" r="1.15" />
              <rect x="8.8" y="11.05" width="12.2" height="1.9" rx=".95" />
            </g>
          </svg>
        </button>
      </div>
      {chips.length > 0 && (
        <div className="activeChips">
          {chips.map(([label, patch], i) => (
            <button
              key={i + label}
              aria-label={'Remove ' + label}
              onClick={() => remove(patch)}
            >
              {label}
              <X />
            </button>
          ))}
          <button onClick={() => remove({ ...reset, query: null })}>
            Clear all filters
          </button>
        </div>
      )}
      {editing && (
        <FilterSheet state={state} update={update} close={() => edit(false)} />
      )}
      {!count && (
        <div className="noPlaces">
          <MapPin />
          <h3>
            {state.query === ''
              ? 'Enter a destination'
              : 'No destinations match'}
          </h3>
          <p>
            {state.saved
              ? 'Save a place with the heart button or turn off Saved only.'
              : 'Try beaches, temples or a country, or remove a filter.'}
          </p>
          <button
            className="apply"
            onClick={() => remove({ ...defaults, view: state.view })}
          >
            Explore all destinations
          </button>
        </div>
      )}
    </div>
  )
}
