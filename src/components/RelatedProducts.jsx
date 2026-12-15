import { Link } from 'react-router'
import { useFetch } from '../hooks/useFetch.js'
import { fetchProductsByCategory } from '../api.js'
import { formatPrice } from '../utils/format.js'

function RelatedProducts({ category, productId }) {
    const { data: products, error, isLoading } = useFetch(fetchProductsByCategory, [category], [])
    if (isLoading) return <p className="empty">Загрузка похожих товаров…</p>
    if (error) return <p className="error">Не удалось загрузить похожие товары: {error}</p>
    const related = products.filter(p => p.id !== productId).slice(0, 3)
    if (related.length === 0) return <p className="empty">Похожих товаров нет.</p>
    return (
        <section className="related-products">
            <h3>Похожие товары</h3>
            <div className="related-list">
                {related.map(p => (
                    <article key={p.id} className="related-card">
                        <Link className="title-link" to={`/products/${p.id}`}>{p.title}</Link>
                        <p className="related-price">{formatPrice(p.price)}</p>
                    </article>
                ))}
            </div>
        </section>
    )
}

export default RelatedProducts
