import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { Link, useParams } from 'react-router'
import { fetchProduct } from '../api.js'
import { useFetch } from '../hooks/useFetch.js'
import ProductView from '../components/ProductView.jsx'

function ProductPage() {
    const { productId } = useParams()
    const { data: product, error, errorStatus, isLoading, reload } = useFetch(fetchProduct, [productId])
    useDocumentTitle(isLoading ? 'Загрузка товара' : errorStatus === 404 ? 'Товар не найден' : error ? 'Ошибка загрузки' : product.title)
    if (isLoading) return <p className="empty">Загрузка товара…</p>
    if (error) {
        return (
            <section className="details narrow">
                <h2>{errorStatus === 404 ? 'Товар не найден' : 'Ошибка загрузки'}</h2>
                {errorStatus !== 404 && <>
                    <p className="error">{error}</p>
                    <button type="button" onClick={reload}>Повторить</button>
                </>}
                <p><Link to="/">← Вернуться в каталог</Link></p>
            </section>
        )
    }
    return <ProductView product={product} />
}

export default ProductPage
