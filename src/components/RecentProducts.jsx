import { useState } from 'react'
import { Link } from 'react-router'
import { useCatalog } from '../context/CatalogContext.js'
import { loadRecent } from '../utils/recentStorage.js'
import { formatPrice } from '../utils/format.js'

function RecentProducts() {
    const { products } = useCatalog()
    const [ids] = useState(loadRecent)
    const recent = ids.map(id => products.find(p => p.id === id)).filter(Boolean)
    if (recent.length === 0) return null
    return (
        <section className="recent-products">
            <h2>Вы смотрели</h2>
            <div className="related-list">
                {recent.map(product => (
                    <article className="related-card" key={product.id}>
                        <Link className="title-link" to={`/products/${product.id}`}>{product.title}</Link>
                        <p className="related-price">{formatPrice(product.price)}</p>
                    </article>
                ))}
            </div>
        </section>
    )
}

export default RecentProducts
