export const defaultFilters = { query: '', category: '', onlyInStock: false, sort: 'price-asc' }

export function filtersFromSearchParams(params) {
    const sort = params.get('sort')
    return {
        query: params.get('q') ?? '',
        category: params.get('category') ?? '',
        onlyInStock: params.get('stock') === '1',
        sort: ['default', 'price-asc', 'price-desc', 'title'].includes(sort) ? sort : defaultFilters.sort,
    }
}

export function filtersToSearchParams(filters) {
    const params = {}
    if (filters.query !== '') params.q = filters.query
    if (filters.category !== '') params.category = filters.category
    if (filters.onlyInStock) params.stock = '1'
    if (filters.sort !== defaultFilters.sort) params.sort = filters.sort
    return params
}

export function filterProducts(products, filters) {
    const query = filters.query.trim().toLowerCase()
    return products.filter(p => p.title.toLowerCase().includes(query) &&
        (filters.category === '' || p.category === filters.category) &&
        (!filters.onlyInStock || p.stock > 0))
}

export function sortProducts(products, sort) {
    if (sort === 'price-asc') return products.toSorted((a, b) => a.price - b.price)
    if (sort === 'price-desc') return products.toSorted((a, b) => b.price - a.price)
    if (sort === 'title') return products.toSorted((a, b) => a.title.localeCompare(b.title, 'ru'))
    return products
}
