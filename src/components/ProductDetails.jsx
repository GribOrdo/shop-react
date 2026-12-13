import RelatedProducts from './RelatedProducts.jsx'
import { useFetch } from '../hooks/useFetch.js'
import { fetchProduct } from '../api.js'
import { formatPrice } from '../utils/format.js'

function ProductDetails({
  productId,
  stock,
  inCart,
  onAdd,
  onSelect,
  onClose
}) {
  const {
    data: product,
    error,
    isLoading,
    reload,
  } = useFetch(fetchProduct, [productId])

  let content

  if (isLoading) {
    content = (
      <p className="empty">
        Загрузка…
      </p>
    )
  } else if (error) {
    content = (
      <div className="load-error">
        <p>
          Не удалось загрузить товар:
          {' '}{error}
        </p>

        <button
          type="button"
          onClick={reload}
        >
          Повторить
        </button>
      </div>
    )
  } else {

    const currentStock = stock ?? product.stock

    const available = Math.max(
      0,
      currentStock - inCart
    )

    const hasDiscount = (
      product.oldPrice > product.price
    )

    const discount = hasDiscount
      ? Math.round(
        (product.oldPrice - product.price)
        / product.oldPrice * 100
      )
      : 0

    content = (
      <>
        <span className="card-category">
          {product.category}
        </span>

        <h2>{product.title}</h2>

        <p>{product.description}</p>

        <RelatedProducts
          category={product.category}
          productId={product.id}
          onSelect={onSelect}
        />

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

        {currentStock > 0 ? (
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
      </>
    )
  }

  return (
    <section className="details">
      <button
        type="button"
        className="secondary details-close"
        onClick={onClose}
      >
        Закрыть
      </button>

      {content}
    </section>
  )
}

export default ProductDetails
