declare const __CATALOGUE__: {
  beaches: Place[]
  temples: Place[]
  countries: { name: string; cities: Place[] }[]
}
export const raw = __CATALOGUE__
export type Place = {
  id: string
  name: string
  country: string
  category: string
  location: string
  keywords: string[]
  imageAlt: string
  imagePosition: string
  description: string
  travelTip: string
  image: string
  timeZone: string
}
function valid(p: unknown): p is Place {
  return (
    !!p &&
    typeof p === 'object' &&
    Array.isArray(Reflect.get(p, 'keywords')) &&
    [
      'id',
      'name',
      'country',
      'location',
      'category',
      'description',
      'travelTip',
      'image',
      'timeZone',
    ].every((k) => typeof Reflect.get(p, k) === 'string')
  )
}
export const places: Place[] = [
  ...raw.beaches,
  ...raw.temples,
  ...raw.countries.flatMap((c) => c.cities),
]
if (!places.every(valid)) throw Error('Invalid destination data')
export const lookup = new Map(places.map((p) => [p.id, p]))
export const photo = (p: Place) => import.meta.env.BASE_URL + p.image
