import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useSearchParams } from 'react-router'
import CatalogResults from '../components/CatalogResults.jsx'
import { filtersFromSearchParams, filtersToSearchParams } from '../utils/catalog.js'

function CatalogPage() {
    useDocumentTitle('Каталог')
    const [searchParams, setSearchParams] = useSearchParams()
    const filters = filtersFromSearchParams(searchParams)

    const rawPage = Number(searchParams.get('page') ?? 1)
    const requestedPage = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1

    function changePage(page) {
        const params = filtersToSearchParams(filters)
        if (page > 1) params.page = String(page)
        setSearchParams(params)
    }

    function updateFilter(name, value) {
        setSearchParams(filtersToSearchParams({ ...filters, [name]: value }), {
            replace: name === 'query',
        })
    }
    return <CatalogResults filters={filters} onChange={updateFilter}
        requestedPage={requestedPage} onPageChange={changePage}
        onReset={() => setSearchParams({})} />
}

export default CatalogPage
