import { useFetch } from '../hooks/useFetch.js'
import { fetchProductsByCategory } from '../api.js'
import { formatPrice } from '../utils/format.js'

function RelatedProducts({
  category,
  productId,
  onSelect
}) {
  const {
    data: products,
    error,
    isLoading,
  } = useFetch(
    fetchProductsByCategory,
    [category],
    []
  )

  if (isLoading) {
    return (
      <p className="empty">
        Загрузка похожих товаров…
      </p>
    )
  }

  if (error) {
    return (
      <p className="error">
        Не удалось загрузить похожие товары:
        {' '}{error}
      </p>
    )
  }

  const related = products
    .filter(product => product.id !== productId)
    .slice(0, 3)

  if (related.length === 0) {
    return (
      <p className="empty">
        Похожих товаров нет.
      </p>
    )
  }

  return (
    <section className="related-products">
      <h3>Похожие товары</h3>

      <div className="related-list">
        {related.map(product => (
          <article
            key={product.id}
            className="related-card"
          >
            <button
              type="button"
              className="title-link"
              onClick={() =>
                onSelect(product.id)
              }
            >
              {product.title}
            </button>

            <p className="related-price">
              {formatPrice(product.price)}
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default RelatedProducts
