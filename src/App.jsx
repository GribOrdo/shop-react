import CheckoutForm from './components/CheckoutForm.jsx'
import { formatPrice } from './utils/format.js'
import { useState, useReducer } from 'react'
import Header from './components/Header.jsx'
import ProductList from './components/ProductList.jsx'
import Footer from './components/Footer.jsx'
import Cart from './components/Cart.jsx'
import Filters from './components/Filters.jsx'
import { products } from './data/products.js'
import { calculatePromoDiscount } from './utils/promo.js'
import { cartReducer } from './utils/cartReducer.js'
import {
  filterProducts,
  sortProducts
} from './utils/catalog.js'

import './App.css'

const initialFilters = {
  query: '',
  category: '',
  onlyInStock: false,
  sort: 'price-asc',
}

const categories = [
  ...new Set(products.map(product => product.category))
].toSorted()

function App() {
  const shopName = 'ТехноМаркет'

  const [cartItems, dispatch] = useReducer(
    cartReducer,
    []
  )
  const [filters, setFilters] = useState(initialFilters)
  const [isCheckout, setIsCheckout] = useState(false)
  const [lastOrder, setLastOrder] = useState(null)

  const availableCount = products.filter(
    product => product.stock > 0
  ).length

  const visibleProducts = sortProducts(
    filterProducts(products, filters),
    filters.sort
  )

  const cartLines = cartItems.map(item => ({
    ...item,
    product: products.find(
      product => product.id === item.productId
    ),
  }))

  const cartCount = cartLines.reduce(
    (sum, line) => sum + line.quantity,
    0
  )

  const cartTotal = cartLines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0
  )

  function updateFilter(name, value) {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  function addToCart(productId) {
    const product = products.find(
      product => product.id === productId
    )

    if (!product) {
      return
    }

    dispatch({
      type: 'add',
      productId,
      stock: product.stock,
    })

    setLastOrder(null)
  }

  function changeQuantity(productId, delta) {
    const product = products.find(
      product => product.id === productId
    )

    if (!product) {
      return
    }

    dispatch({
      type: 'change',
      productId,
      delta,
      stock: product.stock,
    })
  }

  function setQuantity(productId, quantity) {
    const product = products.find(
      product => product.id === productId
    )

    if (!product) {
      return
    }

    dispatch({
      type: 'set',
      productId,
      quantity,
      stock: product.stock,
    })
  }

  function removeFromCart(productId) {
    dispatch({
      type: 'remove',
      productId,
    })
  }

  function clearCart() {
    dispatch({
      type: 'clear',
    })

    setIsCheckout(false)
  }

  function placeOrder(customer) {
    if (cartLines.length === 0) {
      return
    }

    const discount = calculatePromoDiscount(
      cartTotal,
      customer.promo
    )

    const order = {
      number: Date.now() % 100000,

      customer,

      items: cartLines.map(line => ({
        productId: line.productId,
        title: line.product.title,
        price: line.product.price,
        quantity: line.quantity,
      })),

      promoCode: customer.promo.trim().toUpperCase(),

      subtotal: cartTotal,

      discount,

      total: cartTotal - discount,
    }

    console.log('Новый заказ:', order)

    setLastOrder(order)
    dispatch({ type: 'clear' })
    setIsCheckout(false)
  }

  return (
    <>
      <Header
        shopName={shopName}
        productCount={products.length}
        availableCount={availableCount}
        cartCount={cartCount}
        cartTotal={cartTotal}
      />

      <main className="layout">
        <div>
          <Filters
            filters={filters}
            categories={categories}
            onChange={updateFilter}
            onReset={() => setFilters(initialFilters)}
          />

          <p className="results-count">
            Найдено {visibleProducts.length} из {products.length}
          </p>

          <ProductList
            products={visibleProducts}
            cartItems={cartItems}
            onAdd={addToCart}
            onReset={() => setFilters(initialFilters)}
          />
        </div>

        <aside>
          {lastOrder && (
            <p className="success">
              Спасибо, {lastOrder.customer.name}!
              Заказ №{lastOrder.number} на{' '}
              {formatPrice(lastOrder.total)} оформлен.
            </p>
          )}

          {isCheckout && cartLines.length > 0 ? (
            <CheckoutForm
              total={cartTotal}
              onSubmit={placeOrder}
              onCancel={() => setIsCheckout(false)}
            />
          ) : (
            <Cart
              lines={cartLines}
              total={cartTotal}
              onChangeQuantity={changeQuantity}
              onSetQuantity={setQuantity}
              onRemove={removeFromCart}
              onClear={clearCart}
              onCheckout={() => setIsCheckout(true)}
            />
          )}
        </aside>
      </main>

      <Footer
        shopName={shopName}
        year={new Date().getFullYear()}
      />
    </>
  )
}

export default App
