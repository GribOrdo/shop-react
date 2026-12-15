import { useState, useEffect } from 'react'
import CatalogResults from '../components/CatalogResults.jsx'
import { loadFilters, saveFilters } from '../utils/filterStorage.js'

const initialFilters = { query: '', category: '', onlyInStock: false, sort: 'price-asc' }

function CatalogPage() {
    const [filters, setFilters] = useState(() => loadFilters(initialFilters))
    useEffect(() => { saveFilters(filters) }, [filters])
    return (
        <CatalogResults filters={filters}
            onChange={(name, value) => setFilters(prev => ({ ...prev, [name]: value }))}
            onReset={() => setFilters(initialFilters)} />
    )
}

export default CatalogPage
