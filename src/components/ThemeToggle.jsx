import { useSyncExternalStore } from 'react'

// public/theme.js sets the initial theme. Its events keep aria-pressed in sync across tabs and system changes.
function subscribe(update) {
  window.addEventListener('themechange', update)
  return () => window.removeEventListener('themechange', update)
}

export function useDarkTheme() {
  return useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === 'dark')
}

export default function ThemeToggle() {
  const dark = useDarkTheme()
  return (
    <button className="theme-toggle" type="button" aria-label="Dark mode" aria-pressed={dark}>
      <span className="sky" aria-hidden="true">
        <svg className="stars" viewBox="0 0 30 26" fill="currentColor">
          <path d="m10 6 1 4 4 1-4 1-1 4-1-4-4-1 4-1z" />
          <circle cx="22" cy="6" r="1" /><circle cx="19" cy="19" r="1.4" />
        </svg>
        <span className="thumb">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <g className="sun">
              <circle cx="12" cy="12" r="5" />
              <path stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"
                d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
            </g>
            <path className="moon" d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z" />
          </svg>
        </span>
      </span>
    </button>
  )
}
