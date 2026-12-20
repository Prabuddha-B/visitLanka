import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { Download, BookOpen, Printer, FileDown, FileUp } from 'lucide-react'
import { store, type Trip } from './model'
import { importTrip } from './storage'
import { lookup } from './places'
import { readTrip, serializeTrip, tripFilename } from './tripDocument'
import { TripSummary } from './TripSummary'
import './journal.css'

type JournalPreviewProps = React.ComponentProps<
  typeof import('./Journal').JournalPreview
>
const JournalPreview = lazy<React.ComponentType<JournalPreviewProps>>(
  async () => {
    try {
      return { default: (await import('./Journal')).JournalPreview }
    } catch {
      return {
        default: ({ close }: { close: () => void }) => (
          <div role="alert" className="tripToast">
            Journal unavailable. Reload to retry.
            <button onClick={close} aria-label="Dismiss">
              &times;
            </button>
          </div>
        ),
      }
    }
  },
)

function download(trip: Trip) {
  const url = URL.createObjectURL(
    new Blob([serializeTrip(trip)], { type: 'application/json' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = tripFilename(trip.name)
  try {
    a.click()
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  }
}
function Review({
  candidate,
  current,
  confirm,
  close,
}: {
  candidate: Trip
  current: Trip | null
  confirm: () => void
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [error, report] = useState('')
  useLayoutEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return createPortal(
    <dialog
      className="importReview"
      aria-labelledby="reviewTitle"
      ref={ref}
      onCancel={close}
    >
      <small>Review trip import</small>
      <h2 id="reviewTitle">{candidate.name}</h2>
      <TripSummary trip={candidate} />
      {candidate.days.map((d, i) => (
        <p key={i}>
          <b>Day {i + 1}</b>{' '}
          {d.map((s) => lookup.get(s.id)?.name).join(' → ') || 'No stops'}
        </p>
      ))}
      <p>
        {current
          ? 'Replacing “' +
            current.name +
            '” will remove its itinerary and notes. '
          : ''}
        Saved places and theme will stay unchanged.
      </p>
      {error && <p role="alert">{error}</p>}
      <div className="reviewActions">
        <button onClick={close}>Cancel</button>
        <button
          onClick={() => {
            if (store.getState().trip !== current) {
              report(
                'The trip has changed. Close this preview and import again.',
              )
              return
            }
            try {
              importTrip(candidate)
              confirm()
            } catch (e) {
              report(e instanceof Error ? e.message : 'Unable to import trip.')
            }
          }}
        >
          {current ? 'Replace trip' : 'Import trip'}
        </button>
      </div>
    </dialog>,
    document.body,
  )
}
export function ExportTools({
  trip,
  onImport,
}: {
  trip: Trip | null
  onImport: (name: string) => void
}) {
  const [open, toggle] = useState(false),
    [preview, show] = useState<'view' | 'print'>(),
    [candidate, review] = useState<{ next: Trip; previous: Trip | null }>()
  const [notice, notify] = useState<{ error: boolean; text: string }>()
  const box = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    file = useRef<HTMLInputElement>(null)
  const close = useCallback(() => show(undefined), [])
  function dismiss() {
    toggle(false)
    trigger.current?.focus()
  }
  function selectFile() {
    dismiss()
    file.current?.click()
  }
  useEffect(() => {
    if (!open) return
    function outside(e: PointerEvent) {
      if (!box.current?.contains(e.target as Node)) toggle(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  useEffect(() => {
    if (!notice || notice.error) return
    const timer = setTimeout(() => notify(undefined), 5000)
    return () => clearTimeout(timer)
  }, [notice])
  return (
    <div
      className="tripExports"
      ref={box}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false)
      }}
      onKeyDown={(e) => {
        if (preview || candidate) return
        if (e.key === 'Escape' && open) {
          e.preventDefault()
          dismiss()
        }
        if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key) || !trip)
          return
        e.preventDefault()
        toggle(true)
        const target = e.target
        requestAnimationFrame(() => {
          const buttons = Array.from(
            box.current?.querySelectorAll<HTMLButtonElement>(
              '.exportMenu button',
            ) ?? [],
          )
          const i = buttons.indexOf(target as HTMLButtonElement)
          const next =
            e.key === 'Home'
              ? 0
              : e.key === 'End'
                ? buttons.length - 1
                : e.key === 'ArrowDown'
                  ? (i + 1) % buttons.length
                  : i <= 0
                    ? buttons.length - 1
                    : i - 1
          buttons[next]?.focus()
        })
      }}
    >
      <input
        type="file"
        ref={file}
        hidden
        accept=".json,application/json"
        aria-label="Choose trip JSON"
        onChange={async (e) => {
          const selected = e.target.files?.[0]
          e.target.value = ''
          if (!selected) return
          notify(undefined)
          try {
            review({ next: await readTrip(selected), previous: trip })
          } catch (e) {
            notify({
              error: true,
              text:
                e instanceof Error ? e.message : 'Could not read trip JSON.',
            })
          }
        }}
      />
      {trip ? (
        <>
          <button
            className="exportTrigger"
            ref={trigger}
            aria-expanded={open}
            aria-controls={open ? 'tripExports' : undefined}
            onClick={() => toggle(!open)}
          >
            <Download />
            Export
          </button>
          {open && (
            <div
              className="exportMenu"
              id="tripExports"
              role="group"
              aria-label="Export options"
            >
              <button
                onClick={() => {
                  dismiss()
                  show('view')
                }}
              >
                <BookOpen />
                Preview travel journal
              </button>
              <button
                onClick={() => {
                  dismiss()
                  show('print')
                }}
              >
                <Printer />
                Print / Save as PDF
              </button>
              <button
                onClick={() => {
                  dismiss()
                  try {
                    download(trip)
                    notify({
                      error: false,
                      text: 'Trip JSON download started.',
                    })
                  } catch {
                    notify({
                      error: true,
                      text: 'Could not download trip JSON.',
                    })
                  }
                }}
              >
                <FileDown />
                Download trip JSON
              </button>
              <button onClick={selectFile}>
                <FileUp />
                Import trip JSON
              </button>
            </div>
          )}
          {preview && (
            <Suspense
              fallback={
                <span className="tripToast" role="status">
                  Loading journal&hellip;
                </span>
              }
            >
              <JournalPreview
                trip={trip}
                direct={preview === 'print'}
                close={close}
              />
            </Suspense>
          )}
        </>
      ) : (
        <button ref={trigger} className="pill" onClick={selectFile}>
          <FileUp />
          Import trip JSON
        </button>
      )}
      {candidate && (
        <Review
          candidate={candidate.next}
          current={candidate.previous}
          close={() => review(undefined)}
          confirm={() => {
            review(undefined)
            onImport(candidate.next.name)
          }}
        />
      )}
      {notice &&
        createPortal(
          <div className="tripToast" role={notice.error ? 'alert' : 'status'}>
            {notice.text}
            <button
              onClick={() => notify(undefined)}
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>,
          document.body,
        )}
    </div>
  )
}
