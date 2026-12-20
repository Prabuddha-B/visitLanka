import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Maximize2, Minimize2, LocateFixed, MapPinned } from 'lucide-react'
import { lookup } from './places'

const coords = new Map<string, L.LatLngTuple>([
  ['mirissa-beach', [5.9444, 80.4597]],
  ['unawatuna-beach', [6.0097, 80.2484]],
  ['bentota-beach', [6.4212, 79.995]],
  ['bora-bora', [-16.5004, -151.7415]],
  ['temple-of-the-sacred-tooth-relic', [7.2936, 80.6413]],
  ['dambulla-cave-temple', [7.8567, 80.6492]],
  ['angkor-wat', [13.4125, 103.867]],
  ['kinkaku-ji', [35.0394, 135.7292]],
  ['kandy', [7.2906, 80.6337]],
  ['ella', [6.8667, 81.0466]],
  ['galle', [6.0329, 80.2168]],
  ['toronto', [43.6532, -79.3832]],
  ['vancouver', [49.2827, -123.1207]],
  ['tokyo', [35.6762, 139.6503]],
  ['kyoto', [35.0116, 135.7681]],
  ['sydney', [-33.8688, 151.2093]],
  ['melbourne', [-37.8136, 144.9631]],
])
export function TripMap({
  order,
  selected,
  pick,
}: {
  order: string
  selected: string
  pick: (id: string) => void
}) {
  const host = useRef<HTMLDivElement>(null),
    panel = useRef<HTMLElement>(null)
  const [map, setMap] = useState<L.Map>(),
    [failed, fail] = useState(false),
    [expanded, expand] = useState(false)
  const markers = useRef(new Map<string, L.Marker>()),
    fit = useRef(() => {}),
    click = useRef(pick)
  useEffect(() => {
    click.current = pick
  }, [pick])
  useEffect(() => {
    const el = host.current!
    const m = L.map(el, {
      attributionControl: true,
      zoomAnimation: false,
      fadeAnimation: false,
      markerZoomAnimation: false,
      scrollWheelZoom: false,
    })
    // Initialize the projection even when the mobile Map tab is hidden.
    // Tiles are only requested once the panel is visible.
    m.setView([7.7, 80.7], 7, { animate: false })
    m.attributionControl.setPrefix(false)
    let failedTile = false
    const tiles = L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      },
    )
    tiles
      .on('tileerror', () => {
        failedTile = true
      })
      .on('load', () => fail(failedTile))
      .on('loading', () => {
        failedTile = false
      })
    const observer = new ResizeObserver(() => {
      if (!el.clientWidth || !el.clientHeight) return
      m.invalidateSize({ animate: false })
      fit.current()
      if (!m.hasLayer(tiles)) tiles.addTo(m)
    })
    observer.observe(el)
    setMap(m)
    return () => {
      observer.disconnect()
      m.remove()
    }
  }, [])
  useEffect(() => {
    if (!map) return
    const group = L.layerGroup().addTo(map),
      points: L.LatLngTuple[] = []
    const ids = JSON.parse(order) as string[]
    ids.forEach((id, i) => {
      const point = coords.get(id)
      if (!point) return
      points.push(point)
      const title = i + 1 + '. ' + lookup.get(id)?.name
      const marker = L.marker(point, {
        title,
        icon: L.divIcon({
          className: 'pin',
          html: String(i + 1),
          iconSize: [34, 34],
        }),
      })
        .addTo(group)
        .on('click', () => click.current(id))
      marker.getElement()?.setAttribute('aria-label', title)
      markers.current.set(id, marker)
    })
    if (points.length === ids.length && points.length > 1)
      L.polyline(points, {
        color: '#ac481f',
        weight: 4,
        dashArray: '7 8',
        interactive: false,
      }).addTo(group)
    fit.current = () => {
      if (!host.current?.clientWidth) return
      if (points.length)
        map.fitBounds(points, {
          padding: [42, 50],
          maxZoom: 13,
          animate: false,
        })
      else map.setView([7.7, 80.7], 7, { animate: false })
    }
    fit.current()
    return () => {
      group.remove()
      markers.current.clear()
    }
  }, [map, order])
  useEffect(() => {
    markers.current.forEach((m, id) => {
      m.getElement()?.classList.toggle('active', id === selected)
      m.setZIndexOffset(id === selected ? 1000 : 0)
      if (id === selected && map && host.current?.clientWidth)
        map.panInside(m.getLatLng(), { padding: [36, 36], animate: false })
    })
  }, [selected, order, map])
  useEffect(() => {
    if (!expanded) return
    const el = panel.current!
    const others = [
      ...Array.from(el.parentElement!.children),
      ...Array.from(el.parentElement!.parentElement!.children),
      document.querySelector('.plannerNav'),
    ].filter(
      (n): n is HTMLElement => n instanceof HTMLElement && !n.contains(el),
    )
    others.forEach((n) => (n.inert = true))
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') expand(false)
    }
    window.addEventListener('keydown', escape)
    return () => {
      others.forEach((n) => (n.inert = false))
      window.removeEventListener('keydown', escape)
    }
  }, [expanded])
  return (
    <section
      ref={panel}
      className={'glass atlas' + (expanded ? ' expanded' : '')}
      aria-label="Interactive map"
    >
      <div className="panelHead">
        <MapPinned />
        <h2>Trip map</h2>
        <button aria-label="Fit all stops" onClick={() => fit.current()}>
          <LocateFixed />
        </button>
        <button
          aria-label={expanded ? 'Exit fullscreen' : 'Fullscreen map'}
          onClick={() => expand(!expanded)}
        >
          {expanded ? <Minimize2 /> : <Maximize2 />}
        </button>
      </div>
      <div className="cartography" ref={host} />
      {failed && (
        <div role="status" className="offline">
          Some map tiles are unavailable.{' '}
          <button
            onClick={() =>
              map?.eachLayer((l) => {
                if (l instanceof L.TileLayer) l.redraw()
              })
            }
          >
            Retry
          </button>
        </div>
      )}
      <footer>
        {order === '[]'
          ? 'Add a stop to see it on the map.'
          : (JSON.parse(order) as string[]).some((id) => !coords.has(id))
            ? 'Some locations are unavailable.'
            : 'Illustrative connections only · Not directions'}
      </footer>
    </section>
  )
}
