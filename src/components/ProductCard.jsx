import { formatPrice } from '../utils/format.js'

function ProductCard({
  product,
  inCart,
  onAdd,
  onSelect
}) {
  const available = Math.max(
    0,
    product.stock - inCart
  )

  const hasDiscount = product.oldPrice > product.price

  const discount = hasDiscount
    ? Math.round(
      (product.oldPrice - product.price)
      / product.oldPrice * 100
    )
    : 0

  return (
    <article className="card">
      <span className="card-category">
        {product.category}
      </span>

      <h2>
        <button
          type="button"
          className="title-link"
          onClick={() => onSelect(product.id)}
        >
          {product.title}
        </button>
      </h2>

      {hasDiscount && (
        <div className="card-discount">
          <s className="card-old-price">
            {formatPrice(product.oldPrice)}
          </s>

          <span className="discount-badge">
            −{discount}%
          </span>
        </div>
      )}

      <p className="card-price">
        {formatPrice(product.price)}
      </p>

      {product.stock > 0 ? (
        <p className="card-stock">
          Осталось: {available} шт.
        </p>
      ) : (
        <p className="card-stock out">
          Нет в наличии
        </p>
      )}

      <button
        type="button"
        disabled={available <= 0}
        onClick={() => onAdd(product.id)}
      >
        В корзину
      </button>

      {inCart > 0 && (
        <p className="card-incart">
          В корзине: {inCart}
        </p>
      )}
    </article>
  )
}

export default ProductCard
