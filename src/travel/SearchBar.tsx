import { useEffect, useRef, useState, type RefObject } from 'react'
import { Search } from 'lucide-react'
import { photo, type Place } from './places'
import { suggestions } from './discovery'
import './discovery.css'

type Props = {
  inputRef: RefObject<HTMLInputElement | null>
  query: string
  onSearch: (value: string) => void
  onClear: () => void
}
export default function SearchBar({
  inputRef,
  query,
  onSearch,
  onClear,
}: Props) {
  const [text, setText] = useState(query),
    [typing, setTyping] = useState(false)
  const [items, setItems] = useState<Place[]>([]),
    [index, highlight] = useState(-1)
  const form = useRef<HTMLFormElement>(null)
  const open = typing && items.length > 0
  function close() {
    setTyping(false)
    highlight(-1)
    setItems([])
  }
  useEffect(() => {
    if (!typing) return
    const timer = setTimeout(() => setItems(suggestions(text)), 250)
    function outside(e: PointerEvent) {
      if (!form.current?.contains(e.target as Node)) close()
    }
    document.addEventListener('pointerdown', outside)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('pointerdown', outside)
    }
  }, [text, typing])
  useEffect(() => {
    if (index >= 0)
      document
        .getElementById('suggestion-' + index)
        ?.scrollIntoView({ block: 'nearest' })
  }, [index])
  function submit(value: string) {
    close()
    setText(value)
    onSearch(value)
  }
  return (
    <form
      ref={form}
      role="search"
      className="search flex items-center"
      onSubmit={(e) => {
        e.preventDefault()
        submit(text)
      }}
      onReset={(e) => {
        e.preventDefault()
        close()
        setText('')
        onClear()
      }}
      noValidate
    >
      <label
        htmlFor="query"
        className="relative flex min-w-0 flex-1 items-center"
      >
        <span className="sr-only">Find a destination</span>
        <Search className="pointer-events-none absolute" aria-hidden="true" />
        <input
          ref={inputRef}
          id="query"
          name="q"
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls="destination-options"
          aria-activedescendant={
            open && index >= 0 ? 'suggestion-' + index : undefined
          }
          autoComplete="off"
          placeholder="Find a destination"
          value={text}
          onFocus={() => setTyping(true)}
          onBlur={close}
          onChange={(e) => {
            setText(e.target.value)
            highlight(-1)
            setItems([])
            setTyping(true)
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Escape' && typing && text) {
              e.preventDefault()
              e.stopPropagation()
              close()
            }
            if (!open) {
              if (e.key === 'ArrowDown' && text) setTyping(true)
              return
            }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              highlight(
                e.key === 'ArrowDown'
                  ? (index + 1) % items.length
                  : index <= 0
                    ? items.length - 1
                    : index - 1,
              )
            } else if (e.key === 'Enter' && items[index]) {
              e.preventDefault()
              submit(items[index].name)
            }
          }}
        />
      </label>
      <button type="submit">Search</button>
      <button type="reset">Clear</button>
      <ul
        data-lenis-prevent=""
        className="suggestionsMenu"
        id="destination-options"
        role="listbox"
        aria-label="Destination suggestions"
        hidden={!open}
      >
        {items.map((p, i) => (
          <li
            id={'suggestion-' + i}
            key={p.id}
            role="option"
            aria-selected={index === i}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => submit(p.name)}
          >
            <img src={photo(p)} alt="" />
            <div>
              {p.name}
              <span>
                {p.location} · {p.country}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </form>
  )
}
