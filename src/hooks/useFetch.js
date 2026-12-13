import { useEffect, useState } from 'react'

export function useFetch(
  loader,
  deps = [],
  initialData = null
) {
  const [attempt, setAttempt] = useState(0)

  const [result, setResult] = useState({
    key: null,
    data: initialData,
    error: null,
  })

  const key = JSON.stringify({
    deps,
    attempt,
  })

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const { deps } = JSON.parse(key)

        const data = await loader(
          ...deps,
          {
            signal: controller.signal,
          }
        )

        if (!controller.signal.aborted) {
          setResult({
            key,
            data,
            error: null,
          })
        }
      } catch (error) {
        if (
          error.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
          setResult({
            key,
            data: null,
            error: error.message,
          })
        }
      }
    }

    load()

    return () => {
      controller.abort()
    }
  }, [loader, key])

  function reload() {
    setAttempt(prev => prev + 1)
  }

  function setData(value) {
    setResult(prev => ({
      ...prev,

      data: typeof value === 'function'
        ? value(prev.data ?? initialData)
        : value,
    }))
  }

  const isLoading = result.key !== key

  return {
    data: result.data ?? initialData,

    error: isLoading
      ? null
      : result.error,

    isLoading,

    reload,

    setData,
  }
}
