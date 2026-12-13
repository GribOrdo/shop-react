import { useEffect, useState } from 'react'
import { searchProducts } from '../api.js'

export function useDebouncedSearch(query) {
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  const searchQuery = query.trim()

  useEffect(() => {
    if (searchQuery === '') {
      return
    }

    const controller = new AbortController()

    const timer = setTimeout(async () => {
      try {
        const data = await searchProducts(
          searchQuery,
          {
            signal: controller.signal,
          }
        )

        if (!controller.signal.aborted) {
          setResult({
            query: searchQuery,
            attempt,

            ids: data.map(
              product => product.id
            ),

            error: null,
          })
        }
      } catch (error) {
        if (
          error.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
          setResult({
            query: searchQuery,
            attempt,
            ids: [],
            error: error.message,
          })
        }
      }
    }, 300)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [searchQuery, attempt])

  const ready =
    result?.query === searchQuery &&
    result?.attempt === attempt

  function reload() {
    setAttempt(prev => prev + 1)
  }

  function reset() {
    setResult(null)
  }

  return {
    ids: ready ? result.ids : [],

    error: searchQuery !== '' && ready
      ? result.error
      : null,

    isLoading: searchQuery !== '' && !ready,

    reload,

    reset,
  }
}
