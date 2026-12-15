import { useEffect } from 'react'
import { rememberProduct } from '../utils/recentStorage.js'
import { Link } from 'react-router'
import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'
import Breadcrumbs from './Breadcrumbs.jsx'
import ProductPrice from './ProductPrice.jsx'
import RelatedProducts from './RelatedProducts.jsx'

function ProductView({ product }) {
    const { products, status } = useCatalog()
    const { getQuantity, addToCart, isSubmitting } = useCart()
    const current = products.find(p => p.id === product.id) ?? product
    const inCart = getQuantity(product.id)
    const available = Math.max(0, current.stock - inCart)
    useEffect(() => { rememberProduct(product.id) }, [product.id])
    return (
        <section className="details">
            <Breadcrumbs product={current} />
            <p className="card-category">{current.category}</p>
            <h2>{current.title}</h2>
            <p>{current.description}</p>
            <ProductPrice product={current} />
            {current.stock > 0 ? <p className="card-stock">Осталось: {available} шт.</p>
                : <p className="card-stock out">Нет в наличии</p>}
            <button type="button" disabled={available <= 0 || isSubmitting || status !== 'success' || !products.some(p => p.id === product.id)}
                onClick={() => addToCart(product.id)}>В корзину</button>
            {inCart > 0 && <p className="card-incart">В корзине: {inCart}.{' '}
                <Link to="/cart">Перейти в корзину</Link></p>}
            <RelatedProducts category={current.category} productId={current.id} />
        </section>
    )
}

export default ProductView
