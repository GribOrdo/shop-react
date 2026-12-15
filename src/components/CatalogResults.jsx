import { useCatalog } from '../context/CatalogContext.js'
import { useDebouncedSearch } from '../hooks/useDebouncedSearch.js'
import { filterProducts, sortProducts } from '../utils/catalog.js'
import CatalogStatus from './CatalogStatus.jsx'
import Filters from './Filters.jsx'
import ProductList from './ProductList.jsx'
import RecentProducts from './RecentProducts.jsx'
import Pagination from './Pagination.jsx'
import ProductSkeleton from './ProductSkeleton.jsx'

function CatalogResults({ filters, onChange, onReset, requestedPage = 1, onPageChange }) {
    const { products, status } = useCatalog()
    const { ids, error, isLoading, reload, reset } = useDebouncedSearch(filters.query)
    const categories = [...new Set(products.map(p => p.category))].toSorted()
    const matched = filters.query.trim() === ''
        ? products
        : products.filter(p => ids.includes(p.id))
    const visibleProducts = sortProducts(
        filterProducts(matched, { ...filters, query: '' }), filters.sort)

    const PAGE_SIZE = 4
    const pageCount = Math.max(1, Math.ceil(visibleProducts.length / PAGE_SIZE))
    const page = Math.min(pageCount, Math.max(1, requestedPage))
    const pageProducts = visibleProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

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
            <RecentProducts />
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
                    <ProductList products={pageProducts} onReset={resetAll} />
                    <Pagination page={page} pageCount={pageCount} onChange={onPageChange} />
                </>
            )}
        </>
    )
}

export default CatalogResults
