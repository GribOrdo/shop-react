import { useEffect, useState } from 'react'

import {
  fetchProductsByCategory
} from '../api.js'

import { formatPrice } from '../utils/format.js'

function RelatedProducts({
  category,
  productId,
  onSelect
}) {
  const [result, setResult] = useState({
    category: null,
    products: [],
    error: null,
  })

  useEffect(() => {
    let ignore = false

    fetchProductsByCategory(category)
      .then(products => {
        if (!ignore) {
          setResult({
            category,
            products,
            error: null,
          })
        }
      })
      .catch(error => {
        if (!ignore) {
          setResult({
            category,
            products: [],
            error: error.message,
          })
        }
      })

    return () => {
      ignore = true
    }
  }, [category])

  if (result.category !== category) {
    return (
      <p className="empty">
        Загрузка похожих товаров…
      </p>
    )
  }

  if (result.error) {
    return (
      <p className="error">
        Не удалось загрузить похожие товары:
        {' '}{result.error}
      </p>
    )
  }

  const related = result.products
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
