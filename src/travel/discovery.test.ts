import { expect, test } from 'vitest'
import {
  defaults,
  discover,
  readDiscovery,
  discoveryUrl,
  suggestions,
  popularPlaces,
  regions,
} from './discovery'
import { places } from './places'
test('popular navigation choices resolve to their own photographed destination', () => {
  expect(popularPlaces.length).toBeGreaterThan(0)
  for (const place of popularPlaces) {
    expect(place.image).toBeTruthy()
    expect(discover({ ...defaults, query: place.name }, [])).toEqual([place])
  }
})
test('cross-page searches keep the Pages base and encode special characters', () => {
  const base = new URL(
    'index.html',
    'https://example.org/visitLanka/about.html',
  )
  const query = 'Tea & coast + hills'
  const url = discoveryUrl(base, { ...defaults, query })
  expect(url.pathname).toBe('/visitLanka/index.html')
  expect(readDiscovery(url.searchParams)?.query).toBe(query)
})
test('recommended order contains the entire catalogue with Sri Lanka first', () => {
  const results = discover(defaults, [])
  expect(results).toHaveLength(places.length)
  expect(
    results
      .slice(0, places.filter((p) => p.country === 'Sri Lanka').length)
      .every((p) => p.country === 'Sri Lanka'),
  ).toBe(true)
})
test('category OR combines with country, region, query and wishlist AND', () => {
  const filters = {
    ...defaults,
    categories: ['temple', 'beach'],
    country: 'Sri Lanka',
    saved: true,
  }
  const saved = ['ella', 'mirissa-beach', 'dambulla-cave-temple', 'angkor-wat']
  expect(discover(filters, saved).map((p) => p.id)).toEqual([
    'mirissa-beach',
    'dambulla-cave-temple',
  ])
  expect(
    discover({ ...filters, region: 'Mirissa' }, saved).map((p) => p.id),
  ).toEqual(['mirissa-beach'])
  expect(
    discover({ ...filters, query: 'temple' }, saved).map((p) => p.id),
  ).toEqual(['dambulla-cave-temple'])
  expect(regions('Japan')).not.toContain('Mirissa')
})
test('alphabetical sorts are inverses and leave source order unchanged', () => {
  const original = places.slice()
  const names = discover({ ...defaults, sort: 'az' }, []).map((p) => p.name)
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')))
  expect(discover({ ...defaults, sort: 'za' }, []).map((p) => p.name)).toEqual(
    names.reverse(),
  )
  expect(places).toEqual(original)
})
test('search aliases, exact cities, countries, regions, and autocomplete', () => {
  for (const [category, aliases] of Object.entries({
    city: ['country', 'countries', 'city', 'cities'],
    beach: ['beach', 'BEACHES'],
    temple: ['temple', 'temples'],
  })) {
    for (const query of aliases)
      expect(discover({ ...defaults, query }, [])).toEqual(
        places.filter((p) => p.category === category),
      )
  }
  expect(
    discover({ ...defaults, query: ' Kyoto, Japan ' }, []).map((p) => p.id),
  ).toEqual(['kyoto'])
  expect(
    discover({ ...defaults, query: 'Sri Lanka' }, []).every(
      (p) => p.category === 'city',
    ),
  ).toBe(true)
  expect(suggestions('uvA pro')[0].id).toBe('ella')
  expect(suggestions('beaches').every((p) => p.category === 'beach')).toBe(true)
  expect(suggestions('sri lanka')).toHaveLength(6)
})
test('URL round trips search, repeated categories, dependent filters and view without losing page context', () => {
  const base = new URL('https://example.org/visitLanka/?ref=home#ella')
  const state = {
    ...defaults,
    query: 'Sri Lanka',
    categories: ['beach', 'temple'],
    country: 'Sri Lanka',
    region: 'Mirissa',
    saved: true,
    view: 'list',
    sort: 'za',
  } as const
  const url = discoveryUrl(base, {
    ...state,
    categories: [...state.categories],
  })
  expect(readDiscovery(url.searchParams)).toEqual(state)
  expect(discoveryUrl(url, null).href).toBe(base.href)
  expect(readDiscovery(base.searchParams)).toBeNull()
  expect(readDiscovery(discoveryUrl(base, defaults).searchParams)).toEqual(
    defaults,
  )
  expect(
    readDiscovery(
      new URLSearchParams(
        'q=Ella&country=Japan&region=Mirissa&sort=no&category=junk',
      ),
    ),
  ).toEqual({ ...defaults, query: 'Ella', country: 'Japan' })
})
test('empty searches, unmatched names and incompatible filters return no results', () => {
  for (const query of ['', '  ', 'Atlantis'])
    expect(discover({ ...defaults, query }, [])).toEqual([])
  expect(
    discover({ ...defaults, country: 'Canada', categories: ['temple'] }, []),
  ).toEqual([])
  expect(discover({ ...defaults, saved: true }, [])).toEqual([])
})
