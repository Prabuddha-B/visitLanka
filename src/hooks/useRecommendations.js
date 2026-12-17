import { useEffect, useRef, useState } from 'react'
import { normalize, searchRecommendations } from '../utils/searchRecommendations'

const idle = { status: 'idle', query: '', results: [] }

export default function useRecommendations() {
  const [search, setSearch] = useState(idle)
  // Keep parsed JSON across searches. Clear resets the results but keeps the data.
  const cache = useRef(null)
  const request = useRef(null)

  useEffect(() => () => request.current?.abort(), [])

  async function submit(input) {
    // Cancel any pending fetch so its response cannot replace a newer search.
    request.current?.abort()
    const query = input.trim().replace(/\s+/g, ' ')
    if (!normalize(query)) {
      setSearch({ ...idle, status: 'empty' })
      return
    }

    const controller = new AbortController()
    request.current = controller
    try {
      if (!cache.current) {
        setSearch({ ...idle, status: 'loading', query })
        const response = await fetch(import.meta.env.BASE_URL + 'data/travel_recommendation_api.json', {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Unable to load destinations')
        const data = await response.json()
        if (controller.signal.aborted) return
        cache.current = data
      }
      const results = searchRecommendations(cache.current, query)
      setSearch({ status: 'success', query, results })
    } catch {
      if (controller.signal.aborted) return
      cache.current = null
      setSearch({ ...idle, status: 'error', query })
    }
  }

  function clear() {
    request.current?.abort()
    setSearch(idle)
  }

  return { search, submit, clear }
}
