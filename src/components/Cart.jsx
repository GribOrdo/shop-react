import { formatPrice } from '../utils/format.js'
import { FREE_DELIVERY_FROM } from '../utils/delivery.js'

function Cart({
  lines,
  total,
  onChangeQuantity,
  onSetQuantity,
  onRemove,
  onClear,
  onCheckout
}) {
  const remaining = Math.max(
    0,
    FREE_DELIVERY_FROM - total
  )
  if (lines.length === 0) {
    return (
      <section className="cart">
        <h2>Корзина</h2>

        <p className="empty">
          Корзина пуста
        </p>
      </section>
    )
  }

  return (
    <section className="cart">
      <h2>Корзина</h2>

      <ul className="cart-lines">
        {lines.map(line => (
          <li
            key={line.productId}
            className="cart-line"
          >
            <span className="cart-title">
              {line.product.title}
            </span>

            <div className="cart-controls">
              <button
                type="button"
                onClick={() =>
                  onChangeQuantity(line.productId, -1)
                }
              >
                −
              </button>

              <input
                type="number"
                className="quantity-input"
                aria-label={`Количество: ${line.product.title}`}
                min={1}
                max={line.product.stock}
                step={1}
                value={line.quantity}
                onChange={e =>
                  onSetQuantity(
                    line.productId,
                    e.target.value
                  )
                }
              />

              <button
                type="button"
                disabled={
                  line.quantity >= line.product.stock
                }
                onClick={() =>
                  onChangeQuantity(line.productId, 1)
                }
              >
                +
              </button>

              <span className="cart-sum">
                {formatPrice(
                  line.product.price * line.quantity
                )}
              </span>

              <button
                type="button"
                className="link"
                onClick={() =>
                  onRemove(line.productId)
                }
              >
                Удалить
              </button>
            </div>
          </li>
        ))}
      </ul>

      <p className="cart-total">
        Итого: {formatPrice(total)}
      </p>

      <p className={
        remaining > 0
          ? 'delivery-info'
          : 'delivery-info free'
      }>
        {remaining > 0
          ? `До бесплатной доставки осталось ${formatPrice(remaining)}`
          : 'Доставка бесплатно'
        }
      </p>

      <div className="cart-actions">
        <button
          type="button"
          onClick={onCheckout}
        >
          Оформить заказ
        </button>

        <button
          type="button"
          className="secondary"
          onClick={onClear}
        >
          Очистить
        </button>
      </div>
    </section>
  )
}

export default Cart
