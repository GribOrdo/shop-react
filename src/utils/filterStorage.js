const FILTERS_KEY = 'technomarket-filters'

export function loadFilters(defaults) {
  try {
    const saved = sessionStorage.getItem(
      FILTERS_KEY
    )

    if (!saved) {
      return defaults
    }

    const data = JSON.parse(saved)

    if (!data || typeof data !== 'object') {
      return defaults
    }

    const allowedSorts = [
      'default',
      'price-asc',
      'price-desc',
      'title',
    ]

    return {
      query: typeof data.query === 'string'
        ? data.query
        : defaults.query,

      category: typeof data.category === 'string'
        ? data.category
        : defaults.category,

      onlyInStock:
        typeof data.onlyInStock === 'boolean'
          ? data.onlyInStock
          : defaults.onlyInStock,

      sort: allowedSorts.includes(data.sort)
        ? data.sort
        : defaults.sort,
    }
  } catch {
    return defaults
  }
}

export function saveFilters(filters) {
  try {
    sessionStorage.setItem(
      FILTERS_KEY,
      JSON.stringify(filters)
    )
  } catch {
    console.warn(
      'Не удалось сохранить фильтры'
    )
  }
}
