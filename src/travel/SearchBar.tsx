import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { photo, type Place } from './places'
import { suggestions, popularPlaces } from './discovery'
import './discovery.css'

type Props = {
  query: string
  onSearch: (value: string) => void
  onClear: () => void
  onClose: () => void
}
export default function SearchBar({
  query,
  onSearch,
  onClear,
  onClose,
}: Props) {
  const [text, setText] = useState(query)
  const [items, setItems] = useState<Place[] | null>(null)
  const [index, highlight] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const popular = !text.trim()
  const options = popular ? popularPlaces : (items ?? [])
  useEffect(() => {
    if (!text.trim()) return
    const timer = setTimeout(() => setItems(suggestions(text)), 250)
    return () => clearTimeout(timer)
  }, [text])
  useEffect(() => {
    if (index >= 0)
      document
        .getElementById('suggestion-' + index)
        ?.scrollIntoView({ block: 'nearest' })
  }, [index])
  function change(value: string) {
    setText(value)
    highlight(-1)
    setItems(null)
  }
  return (
    <form
      className="navSearchForm"
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        onSearch(options[index]?.name ?? text)
      }}
      onReset={(e) => {
        e.preventDefault()
        if (!text && !query) {
          onClose()
          return
        }
        change('')
        input.current?.focus()
        onClear()
      }}
    >
      <div className="navQuery">
        <button type="submit" aria-label="Search">
          <Search />
        </button>
        <input
          ref={input}
          id="query"
          name="q"
          type="search"
          role="combobox"
          aria-label="Find a destination"
          aria-autocomplete="list"
          aria-expanded={options.length > 0}
          aria-controls="destination-options"
          aria-activedescendant={
            options[index] ? 'suggestion-' + index : undefined
          }
          autoComplete="off"
          placeholder="Find a place"
          value={text}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || !options.length) return
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              highlight(
                e.key === 'ArrowDown'
                  ? (index + 1) % options.length
                  : index <= 0
                    ? options.length - 1
                    : index - 1,
              )
            }
          }}
        />
        <button
          type="reset"
          aria-label={text || query ? 'Clear search' : 'Close search'}
        >
          <X />
        </button>
      </div>
      <div className="navSearchCaption" aria-live="polite">
        {popular
          ? 'Popular searches'
          : items === null
            ? 'Searching…'
            : items.length
              ? 'Suggestions'
              : 'No matches. Try beaches or temples.'}
      </div>
      <ul
        id="destination-options"
        role="listbox"
        aria-label={popular ? 'Popular searches' : 'Suggestions'}
        hidden={!options.length}
      >
        {options.map((p, i) => (
          <li
            id={'suggestion-' + i}
            key={p.id}
            role="option"
            aria-selected={index === i}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onSearch(p.name)}
          >
            <img
              loading="lazy"
              decoding="async"
              src={photo(p)}
              alt=""
              style={{ objectPosition: p.imagePosition }}
            />
            <div>
              {p.name}
              {!popular && (
                <small>
                  {p.location} · {p.country}
                </small>
              )}
            </div>
            <ArrowUpRight aria-hidden="true" />
          </li>
        ))}
      </ul>
    </form>
  )
}
