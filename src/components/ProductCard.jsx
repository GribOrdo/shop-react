import { useCart } from '../context/CartContext.js'
import ProductPrice from './ProductPrice.jsx'

function ProductCard({ product, onSelect }) {
    const { getQuantity, addToCart, isSubmitting } = useCart()
    const inCart = getQuantity(product.id)
    const available = Math.max(0, product.stock - inCart)

    return (
        <article className="card">
            <span className="card-category">{product.category}</span>
            <h2>
                <button type="button" className="title-link" onClick={() => onSelect(product.id)}>
                    {product.title}
                </button>
            </h2>
            <ProductPrice product={product} />
            {product.stock > 0
                ? <p className="card-stock">Осталось: {available} шт.</p>
                : <p className="card-stock out">Нет в наличии</p>}
            <button type="button" disabled={available <= 0 || isSubmitting}
                onClick={() => addToCart(product.id)}>
                В корзину
            </button>
            {inCart > 0 && <p className="card-incart">В корзине: {inCart}</p>}
        </article>
    )
}

export default ProductCard
