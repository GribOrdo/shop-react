import { useNavigate, useParams, useSearchParams } from 'react-router'
import CatalogResults from '../components/CatalogResults.jsx'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { filtersFromSearchParams, filtersToSearchParams } from '../utils/catalog.js'

function CatalogPage() {
    const { name } = useParams()
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()
    const filters = { ...filtersFromSearchParams(searchParams), category: name ?? '' }
    useDocumentTitle(name ? `Каталог: ${name}` : 'Каталог')
    const rawPage = Number(searchParams.get('page') ?? 1)
    const requestedPage = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1

    function paramsFor(nextFilters) {
        const params = filtersToSearchParams(nextFilters)
        delete params.category
        return params
    }
    function changePage(page) {
        const params = paramsFor(filters)
        if (page > 1) params.page = String(page)
        setSearchParams(params)
    }
    function updateFilter(name, value) {
        const params = paramsFor({ ...filters, [name]: value })
        if (name === 'category') {
            const path = value === '' ? '/' : `/category/${encodeURIComponent(value)}`
            const query = new URLSearchParams(params).toString()
            navigate(query ? `${path}?${query}` : path)
        } else {
            setSearchParams(params, { replace: name === 'query' })
        }
    }
    return <CatalogResults filters={filters} onChange={updateFilter}
        requestedPage={requestedPage} onPageChange={changePage}
        onReset={() => navigate('/')} />
}

export default CatalogPage
