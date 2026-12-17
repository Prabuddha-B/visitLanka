// Apply the same cleanup to the query and stored names so commas and spacing do not affect matches.
export function normalize(value) {
  return value.toLowerCase().replace(/[,\s-]+/g, ' ').trim()
}

export function searchRecommendations(data, input) {
  const query = normalize(input)
  if (!query) return []

  const { beaches, temples, countries } = data
  // Countries contain nested cities. Each city becomes one recommendation card.
  const cities = countries.flatMap(country => country.cities)
  if (['beach', 'beaches'].includes(query)) return beaches
  if (['temple', 'temples'].includes(query)) return temples
  if (['country', 'countries', 'city', 'cities'].includes(query)) return cities

  const country = countries.find(item => normalize(item.name) === query)
  if (country) return country.cities

  // A city name like Kyoto should select the city before its landmarks.
  const places = [...cities, ...beaches, ...temples]
  const exact = places.filter(place =>
    [place.name, place.name + ' ' + place.country].some(name => normalize(name) === query)
  )
  if (exact.length) return exact

  return places.filter(place =>
    [place.country, place.location, place.location + ' ' + place.country, ...place.keywords]
      .some(term => normalize(term) === query)
  )
}
