import { useCatalog } from '../context/CatalogContext.js'
import ProductSkeleton from './ProductSkeleton.jsx'

function CatalogStatus() {
    const { status, error, retry } = useCatalog()
    if (status === 'loading') return <ProductSkeleton />
    if (status === 'error') {
        return (
            <div className="load-error">
                <p>Не удалось загрузить каталог. {error}</p>
                <button type="button" onClick={retry}>Повторить</button>
            </div>
        )
    }
    return null
}

export default CatalogStatus
