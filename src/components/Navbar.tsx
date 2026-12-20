import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { Provider } from 'react-redux'
import { ArrowUpRight, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { gsap } from 'gsap'
import { Saved } from '../travel/Collection'
import { store } from '../travel/model'
import { defaults, discoveryUrl } from '../travel/discovery'
import SearchBar from '../travel/SearchBar'
import { useDarkTheme } from './ThemeToggle'
import Logo from './Logo'
import './navigation.css'

type Props = {
  about?: boolean
  contact?: boolean
  exploring?: boolean
  query?: string
  onSearch?: (query: string | null, source?: HTMLElement) => void
  onClear?: () => void
  searchButton?: RefObject<HTMLButtonElement | null>
}
type Panel = 'search' | 'menu'
const compact = matchMedia('(max-width: 1139px)')
const pages = ['Home', 'Explore', 'About', 'Contact'] as const
const links = [
  'index.html',
  'index.html?explore=1',
  'about.html',
  'contact.html',
]

function ThemeControl({ label = false }: { label?: boolean }) {
  const dark = useDarkTheme()
  const action = dark ? 'Switch to light mode' : 'Switch to dark mode'
  return (
    <button
      className="theme-toggle navRound"
      aria-label={action}
      title={action}
    >
      <span aria-hidden="true">
        <Sun className="dayIcon" />
        <Moon className="nightIcon" fill="currentColor" />
      </span>
      {label && action}
    </button>
  )
}
function PlanLink() {
  return (
    <a className="navPlan" href="planner.html">
      Plan trip <ArrowUpRight aria-hidden="true" />
    </a>
  )
}
export default function Navbar({
  about = false,
  contact = false,
  exploring = false,
  query = '',
  onSearch,
  onClear,
  searchButton,
}: Props) {
  const header = useRef<HTMLElement>(null)
  const localButton = useRef<HTMLButtonElement>(null)
  const search = searchButton ?? localButton
  const hamburger = useRef<HTMLButtonElement>(null)
  const menuDialog = useRef<HTMLDialogElement>(null)
  const searchDialog = useRef<HTMLDialogElement>(null)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [session, start] = useState(0)
  const active = contact ? 3 : about ? 2 : exploring ? 1 : 0

  useLayoutEffect(() => {
    const bar = header.current!
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from(bar, { opacity: 0, duration: 0.28, ease: 'power2.out' })
      // Same-document changes use CSS. Resume the slide after a page navigation.
      if (!document.referrer || compact.matches) return
      const from = new URL(document.referrer)
      if (from.origin !== location.origin) return
      const previous = links.findIndex(
        (href) => new URL(href, location.href).pathname === from.pathname,
      )
      if (previous < 0) return
      const explore =
        from.searchParams.has('q') || from.searchParams.has('explore')
      const start = previous === 0 && explore ? 1 : previous
      const indicator = bar.querySelector<HTMLElement>('.navCapsule span')
      const slide = indicator?.animate(
        [
          { transform: 'translateX(' + start * 100 + '%)' },
          { transform: indicator.style.transform },
        ],
        { duration: 260, easing: 'ease-out' },
      )
      return () => slide?.cancel()
    })
    const hero = document.querySelector(about ? '.about-hero' : '.island')
    const observer = new IntersectionObserver(
      ([entry]) => bar.classList.toggle('solid', !entry.isIntersecting),
      { rootMargin: '-88px 0px 0px' },
    )
    if (!contact && hero) observer.observe(hero)
    return () => {
      observer.disconnect()
      media.revert()
    }
  }, [about, contact])

  const dismiss = useCallback(
    (restore = true) => {
      const dialog = menuDialog.current?.open
        ? menuDialog.current
        : searchDialog.current
      if (!dialog?.open) return
      dialog.close()
      setPanel(null)
      if (restore) {
        const button =
          dialog === menuDialog.current && compact.matches
            ? hamburger.current
            : search.current
        button?.focus({ preventScroll: true })
      }
    },
    [search],
  )

  const openSearch = useCallback(() => {
    if (searchDialog.current?.open) {
      searchDialog.current.querySelector('input')?.select()
      return
    }
    if (document.querySelector('dialog[open]') && !menuDialog.current?.open)
      return
    dismiss(false)
    start((i) => i + 1)
    setPanel('search')
  }, [dismiss])

  useLayoutEffect(() => {
    if (!panel) return
    const dialog =
      panel === 'menu' ? menuDialog.current! : searchDialog.current!
    if (compact.matches) dialog.showModal()
    else dialog.show()
    if (panel === 'search') {
      const input = dialog.querySelector('input')!
      input.focus({ preventScroll: true })
      input.select()
    }
    function outside(e: Event) {
      if (dialog.matches(':modal')) return
      const node = e.target as Node
      if (!dialog.contains(node) && !search.current?.contains(node))
        dismiss(e.type === 'pointerdown')
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside)
    }
  }, [panel, dismiss, search])

  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !e.altKey
      ) {
        if (
          document.querySelector('dialog[open]') &&
          !menuDialog.current?.open &&
          !searchDialog.current?.open
        )
          return
        e.preventDefault()
        openSearch()
      } else if (
        e.key === 'Escape' &&
        (searchDialog.current?.open || menuDialog.current?.open)
      ) {
        e.preventDefault()
        dismiss()
      }
    }
    const reset = () => dismiss(false)
    const resize = () => dismiss()
    document.addEventListener('keydown', keys)
    compact.addEventListener('change', resize)
    window.addEventListener('popstate', reset)
    window.addEventListener('pagehide', reset)
    return () => {
      document.removeEventListener('keydown', keys)
      compact.removeEventListener('change', resize)
      window.removeEventListener('popstate', reset)
      window.removeEventListener('pagehide', reset)
    }
  }, [openSearch, dismiss])

  function submit(value: string | null, source?: HTMLElement) {
    dismiss(false)
    if (onSearch) onSearch(value, source ?? search.current ?? undefined)
    else
      location.assign(
        discoveryUrl(new URL('index.html', location.href), {
          ...defaults,
          query: value,
        }).href,
      )
  }
  function navigation(mobile: boolean) {
    return pages.map((page, i) => (
      <a
        key={page}
        href={links[i]}
        aria-current={active === i ? 'page' : undefined}
        onClick={(e) => {
          if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
          if (i === 1 && onSearch) {
            e.preventDefault()
            submit(
              null,
              mobile ? (hamburger.current ?? undefined) : e.currentTarget,
            )
          } else dismiss(false)
        }}
      >
        {page}
      </a>
    ))
  }
  return (
    <header
      ref={header}
      className={'site-header vlHeader ' + (contact ? 'solid contactNav' : '')}
    >
      <nav aria-label="Main" className="navRow">
        <Logo />
        <div className="navCapsule">
          <span
            aria-hidden="true"
            style={{ transform: 'translateX(' + active * 100 + '%)' }}
          />
          {navigation(false)}
        </div>
        <div className="navActions">
          <button
            ref={search}
            className="navRound navSearch"
            aria-label="Search destinations"
            aria-keyshortcuts="Control+k Meta+k"
            aria-haspopup="dialog"
            aria-expanded={panel === 'search'}
            aria-controls="navSearchPanel"
            onClick={() => (panel === 'search' ? dismiss() : openSearch())}
          >
            <Search />
          </button>
          <Provider store={store}>
            <Saved explore={() => submit(null)} />
          </Provider>
          <ThemeControl />
          <PlanLink />
          <button
            className="navRound navMenu"
            ref={hamburger}
            aria-label="Open navigation"
            aria-haspopup="dialog"
            aria-expanded={panel === 'menu'}
            aria-controls="navDrawer"
            onClick={() => setPanel('menu')}
          >
            <Menu />
          </button>
          <dialog
            ref={searchDialog}
            id="navSearchPanel"
            aria-label="Search destinations"
            data-lenis-prevent=""
            onCancel={(e) => {
              e.preventDefault()
              dismiss()
            }}
            onClick={(e) => {
              if (e.target === e.currentTarget) dismiss()
            }}
          >
            <SearchBar
              key={session}
              query={query}
              onSearch={submit}
              onClear={() => {
                if (exploring) {
                  dismiss()
                  onClear?.()
                }
              }}
              onClose={() => dismiss()}
            />
          </dialog>
        </div>
      </nav>
      <dialog
        id="navDrawer"
        ref={menuDialog}
        aria-label="Navigation"
        data-lenis-prevent=""
        onCancel={(e) => {
          e.preventDefault()
          dismiss()
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dismiss()
        }}
      >
        <div>
          <div className="drawerTop">
            <Logo />
            <button
              className="navRound"
              aria-label="Close navigation"
              onClick={() => dismiss()}
            >
              <X />
            </button>
          </div>
          <nav aria-label="Mobile">{navigation(true)}</nav>
          <PlanLink />
          <ThemeControl label />
        </div>
      </dialog>
    </header>
  )
}
