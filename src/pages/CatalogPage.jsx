import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useSearchParams } from 'react-router'
import CatalogResults from '../components/CatalogResults.jsx'
import { filtersFromSearchParams, filtersToSearchParams } from '../utils/catalog.js'

function CatalogPage() {
    useDocumentTitle('Каталог')
    const [searchParams, setSearchParams] = useSearchParams()
    const filters = filtersFromSearchParams(searchParams)

    function updateFilter(name, value) {
        setSearchParams(filtersToSearchParams({ ...filters, [name]: value }), {
            replace: name === 'query',
        })
    }
    return <CatalogResults filters={filters} onChange={updateFilter}
        onReset={() => setSearchParams({})} />
}

export default CatalogPage
