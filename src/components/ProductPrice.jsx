import { formatPrice } from '../utils/format.js'

function ProductPrice({ product }) {
    const hasDiscount = product.oldPrice > product.price
    const discount = hasDiscount
        ? Math.round((product.oldPrice - product.price) / product.oldPrice * 100)
        : 0
    return (
        <>
            {hasDiscount && (
                <div className="card-discount">
                    <s className="card-old-price">{formatPrice(product.oldPrice)}</s>
                    <span className="discount-badge">−{discount}%</span>
                </div>
            )}
            <p className="card-price">{formatPrice(product.price)}</p>
        </>
    )
}

export default ProductPrice
