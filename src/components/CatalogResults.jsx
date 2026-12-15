import { useCatalog } from '../context/CatalogContext.js'
import { useDebouncedSearch } from '../hooks/useDebouncedSearch.js'
import { filterProducts, sortProducts } from '../utils/catalog.js'
import CatalogStatus from './CatalogStatus.jsx'
import Filters from './Filters.jsx'
import ProductList from './ProductList.jsx'
import ProductSkeleton from './ProductSkeleton.jsx'

function CatalogResults({ filters, onChange, onReset, onSelect }) {
    const { products, status } = useCatalog()
    const { ids, error, isLoading, reload, reset } = useDebouncedSearch(filters.query)
    const categories = [...new Set(products.map(p => p.category))].toSorted()
    const matched = filters.query.trim() === ''
        ? products
        : products.filter(p => ids.includes(p.id))
    const visibleProducts = sortProducts(
        filterProducts(matched, { ...filters, query: '' }), filters.sort)

    function change(name, value) {
        if (name === 'query' && value.trim() !== filters.query.trim()) reset()
        onChange(name, value)
    }
    function resetAll() {
        if (filters.query.trim() !== '') reset()
        onReset()
    }
    if (status !== 'success') return <CatalogStatus />

    return (
        <>
            <Filters filters={filters} categories={categories}
                onChange={change} onReset={resetAll} />
            {isLoading ? <ProductSkeleton /> : error ? (
                <div className="load-error">
                    <p>Ошибка поиска: {error}</p>
                    <button type="button" onClick={reload}>Повторить</button>
                </div>
            ) : (
                <>
                    <p className="results-count">Найдено {visibleProducts.length} из {products.length}</p>
                    <ProductList products={visibleProducts} onSelect={onSelect} onReset={resetAll} />
                </>
            )}
        </>
    )
}

export default CatalogResults
