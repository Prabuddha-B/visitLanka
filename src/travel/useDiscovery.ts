import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { usePlan } from './Collection'
import {
  defaults,
  discover,
  discoveryUrl,
  readDiscovery,
  type Discovery,
} from './discovery'
const current = () => readDiscovery(new URLSearchParams(location.search))
export function useDiscovery() {
  const [state, set] = useState(current)
  const [revision, refresh] = useState(0)
  const searchButton = useRef<HTMLButtonElement>(null)
  const returnTo = useRef<number | null>(state ? 0 : null)
  const trigger = useRef<HTMLElement | null>(null)
  const saved = usePlan((s) => (state?.saved ? s.saved : null))
  const results = useMemo(
    () => (state ? discover(state, saved ?? []) : []),
    [state, saved],
  )
  useLayoutEffect(() => {
    if (state || !revision) return
    const target = [trigger.current, searchButton.current].find(
      (el) => el?.getClientRects().length,
    )
    target?.focus({ preventScroll: true })
    trigger.current = null
  }, [revision, state])
  useEffect(() => {
    function restore() {
      const next = current()
      if (next) returnTo.current ??= window.scrollY
      set(next)
      refresh((i) => i + 1)
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  function navigate(next: Discovery | null) {
    const url = discoveryUrl(new URL(location.href), next)
    if (url.href !== location.href) history.pushState(null, '', url)
    set(next)
  }
  function submit(query: string | null, source?: HTMLElement) {
    returnTo.current ??= window.scrollY
    if (!state) trigger.current = source ?? null
    navigate({
      ...defaults,
      query: query === null ? null : query.trim().replace(/\s+/g, ' '),
    })
    refresh((i) => i + 1)
  }
  function clear() {
    navigate(null)
    refresh((i) => i + 1)
  }
  return {
    state,
    revision,
    results,
    searchButton,
    submit,
    clear,
    returnTo,
    update: (patch: Partial<Discovery>) =>
      navigate({ ...defaults, ...state, ...patch }),
  }
}
