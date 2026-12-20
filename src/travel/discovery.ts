import { places, raw, type Place } from './places'
import {
  normalize,
  searchRecommendations,
} from '../utils/searchRecommendations'

export type Filters = {
  categories: string[]
  country: string
  region: string
  saved: boolean
}
export type Discovery = Filters & {
  query: string | null
  sort: 'recommended' | 'az' | 'za'
  view: 'grid' | 'list'
}
export const defaults: Discovery = {
  query: null,
  sort: 'recommended',
  view: 'grid',
  categories: [],
  country: '',
  region: '',
  saved: false,
}
const distinct = (values: string[]) => [...new Set(values)].sort()
export const countries = distinct(places.map((p) => p.country))
export const categories = distinct(places.map((p) => p.category))
export const regions = (country: string) =>
  distinct(
    places
      .filter((p) => !country || p.country === country)
      .map((p) => p.location),
  )
const local = (p: Place) => Number(p.country === 'Sri Lanka')
const recommended = (a: Place, b: Place) => local(b) - local(a)
const terms = (p: Place) =>
  [p.name, p.country, p.location, p.category, ...p.keywords].map(normalize)
export const popularPlaces = ['ella', 'mirissa-beach', 'kandy']
  .map((id) => places.find((p) => p.id === id))
  .filter((place): place is Place => !!place)

export function suggestions(input: string) {
  const q = normalize(input)
  if (!q) return []
  const exact = new Set<Place>(searchRecommendations(raw, q))
  function score(p: Place) {
    const fields = terms(p)
    if (fields[0] === q) return 0
    if (fields[0].startsWith(q)) return 1
    if (exact.has(p) || fields.includes(q)) return 2
    if (fields.some((t) => t.startsWith(q))) return 3
    if (fields.some((t) => t.includes(q))) return 4
    return Infinity
  }
  return places
    .filter((p) => Number.isFinite(score(p)))
    .sort((a, b) => score(a) - score(b) || recommended(a, b))
    .slice(0, 6)
}
export function discover(state: Discovery, saved: string[]) {
  const { query, categories, country, region, sort } = state
  let matches = places
  if (query !== null) {
    const q = normalize(query)
    if (!q) return []
    const exact: Place[] = searchRecommendations(raw, q)
    matches = exact.length
      ? exact
      : places.filter((p) => terms(p).some((t) => t.includes(q)))
  }
  return matches
    .filter(
      (p) =>
        (!categories.length || categories.includes(p.category)) &&
        (!country || p.country === country) &&
        (!region || p.location === region) &&
        (!state.saved || saved.includes(p.id)),
    )
    .sort(
      sort === 'recommended'
        ? recommended
        : (a, b) =>
            a.name.localeCompare(b.name, 'en') * (sort === 'az' ? 1 : -1),
    )
}
export function readDiscovery(params: URLSearchParams): Discovery | null {
  if (!params.has('explore') && !params.has('q')) return null
  const country = params.get('country') ?? '',
    region = params.get('region') ?? '',
    sort = params.get('sort')
  const selected = countries.includes(country) ? country : ''
  return {
    query: params.get('q'),
    categories: categories.filter((c) => params.getAll('category').includes(c)),
    country: selected,
    region: regions(selected).includes(region) ? region : '',
    saved: params.get('saved') === '1',
    sort: sort === 'az' || sort === 'za' ? sort : 'recommended',
    view: params.get('view') === 'list' ? 'list' : 'grid',
  }
}
export function discoveryUrl(url: URL, state: Discovery | null) {
  const next = new URL(url),
    params = next.searchParams
  for (const key of [
    'explore',
    'q',
    'category',
    'country',
    'region',
    'saved',
    'sort',
    'view',
  ])
    params.delete(key)
  if (!state) return next
  if (state.query === null) params.set('explore', '1')
  else params.set('q', state.query)
  state.categories.forEach((c) => params.append('category', c))
  if (state.country) params.set('country', state.country)
  if (state.region) params.set('region', state.region)
  if (state.saved) params.set('saved', '1')
  if (state.sort !== 'recommended') params.set('sort', state.sort)
  if (state.view !== 'grid') params.set('view', state.view)
  return next
}
