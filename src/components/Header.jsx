import { formatPrice } from '../utils/format.js'

function Header({
  shopName,
  productCount,
  availableCount,
  cartCount,
  cartTotal
}) {
  return (
    <header className="header">
      <div>
        <h1>{shopName}</h1>

        <p>
          Товаров в каталоге: {productCount}
        </p>

        <p>
          Товаров в наличии: {availableCount}
        </p>
      </div>

      <div className="header-cart">
        {cartCount > 0
          ? `Корзина: ${cartCount} шт. на ${formatPrice(cartTotal)}`
          : 'Корзина пуста'
        }
      </div>
    </header>
  )
}

export default Header
