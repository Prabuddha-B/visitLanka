export default function SearchBar({ inputRef, onSearch, onClear }) {
  // Form submission handles both Enter and the Search button without reloading the page.
  function submit(event) {
    event.preventDefault()
    onSearch(event.currentTarget.elements.q.value)
  }

  return (
    <form role="search" className="search flex items-center" onSubmit={submit} onReset={onClear} noValidate>
      <label htmlFor="query" className="relative flex min-w-0 flex-1 items-center">
        <span className="sr-only">Find a destination</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
          className="pointer-events-none absolute" aria-hidden="true">
          <circle cx="10" cy="10" r="8" />
          <path d="m16 16 7 7" />
        </svg>
        <input ref={inputRef} type="search" id="query" name="q" placeholder="Find a destination" required />
      </label>
      <button type="submit">Search</button>
      <button type="reset">Clear</button>
    </form>
  )
}
