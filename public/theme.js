// Run before the page styles load, including on the static credits page.
(() => {
  const key = 'visitlanka-theme'
  const system = matchMedia('(prefers-color-scheme: dark)')
  const root = document.documentElement
  let choice

  function apply() {
    root.dataset.theme = choice || (system.matches ? 'dark' : 'light')
    window.dispatchEvent(new Event('themechange'))
  }

  // A saved choice takes priority over the system theme. Recheck it when returning from browser history.
  function restore() {
    try {
      const saved = localStorage.getItem(key)
      choice = ['dark', 'light'].includes(saved) ? saved : null
    } catch { /* Storage may be disabled. */ }
    apply()
  }

  restore()
  system.addEventListener('change', apply)
  window.addEventListener('storage', restore)
  window.addEventListener('pageshow', restore)
  document.addEventListener('click', event => {
    if (!event.target.closest('.theme-toggle')) return
    choice = root.dataset.theme === 'dark' ? 'light' : 'dark'
    apply()
    try { localStorage.setItem(key, choice) } catch { /* Keep this page usable. */ }
  })
})()
