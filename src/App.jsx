import CheckoutForm from './components/CheckoutForm.jsx'
import { formatPrice } from './utils/format.js'
import { useState, useReducer, useEffect } from 'react'
import Header from './components/Header.jsx'
import ProductList from './components/ProductList.jsx'
import ProductDetails from './components/ProductDetails.jsx'
import Footer from './components/Footer.jsx'
import Cart from './components/Cart.jsx'
import Filters from './components/Filters.jsx'
import {
  loadCart,
  saveCart
} from './utils/cartStorage.js'
import { fetchProducts } from './api.js'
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

function App() {

  const shopName = 'ТехноМаркет'

  const [catalog, setCatalog] = useState([])

  const [status, setStatus] = useState('loading')
  const [loadError, setLoadError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  const [cartItems, dispatch] = useReducer(
    cartReducer,
    [],
    loadCart
  )

  const [filters, setFilters] = useState(initialFilters)
  const [selectedId, setSelectedId] = useState(null)
  const [isCheckout, setIsCheckout] = useState(false)
  const [lastOrder, setLastOrder] = useState(null)

  useEffect(() => {
    let ignore = false

    async function load() {
      try {
        const data = await fetchProducts()

        if (!ignore) {
          setCatalog(data)
          setLoadError(null)
          setStatus('success')
        }
      } catch (error) {
        if (!ignore) {
          setLoadError(error.message)
          setStatus('error')
        }
      }
    }

    load()

    return () => {
      ignore = true
    }
  }, [attempt])

  useEffect(() => {
    saveCart(cartItems)
  }, [cartItems])

  const categories = [
    ...new Set(catalog.map(product => product.category))
  ].toSorted()

  const availableCount = catalog.filter(
    product => product.stock > 0
  ).length

  const visibleProducts = sortProducts(
    filterProducts(catalog, filters),
    filters.sort
  )

  const cartLines = cartItems
    .map(item => ({
      ...item,

      product: catalog.find(
        product => product.id === item.productId
      ),
    }))
    .filter(line => line.product !== undefined)

  const cartCount = cartLines.reduce(
    (sum, line) => sum + line.quantity,
    0
  )

  const cartTotal = cartLines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0
  )
  useEffect(() => {
    document.title = cartCount > 0
      ? `(${cartCount}) ТехноМаркет`
      : 'ТехноМаркет'
  }, [cartCount])

  function retryLoad() {
    setStatus('loading')
    setLoadError(null)
    setAttempt(prev => prev + 1)
  }
  function getQuantity(productId) {
    const item = cartItems.find(
      item => item.productId === productId
    )

    return item ? item.quantity : 0
  }
  function updateFilter(name, value) {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  function addToCart(productId) {
    const product = catalog.find(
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
    const product = catalog.find(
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
    const product = catalog.find(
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

    setCatalog(prev =>
      prev.map(product => {
        const item = order.items.find(
          item => item.productId === product.id
        )

        if (!item) {
          return product
        }

        return {
          ...product,

          stock: product.stock - item.quantity,
        }
      })
    )

    setLastOrder(order)
    dispatch({ type: 'clear' })
    setIsCheckout(false)
  }

  return (
    <>
      <Header
        shopName={shopName}
        productCount={catalog.length}
        availableCount={availableCount}
        cartCount={cartCount}
        cartTotal={cartTotal}
      />

      <main className="layout">
        <div>
          {status === 'loading' && (
            <p className="empty">
              Загрузка каталога…
            </p>
          )}

          {status === 'error' && (
            <div className="load-error">
              <p>
                Не удалось загрузить каталог.
                {' '}{loadError}
              </p>

              <button
                type="button"
                onClick={retryLoad}
              >
                Повторить
              </button>
            </div>
          )}

          {status === 'success' && (
            <>
              {selectedId !== null && (
                <ProductDetails
                  productId={selectedId}
                  stock={catalog.find(
                    product => product.id === selectedId
                  )?.stock}
                  inCart={getQuantity(selectedId)}
                  onAdd={addToCart}
                  onClose={() => setSelectedId(null)}
                />
              )}
              <Filters
                filters={filters}
                categories={categories}
                onChange={updateFilter}
                onReset={() =>
                  setFilters(initialFilters)
                }
              />

              <p className="results-count">
                Найдено {visibleProducts.length}
                {' '}из {catalog.length}
              </p>

              <ProductList
                products={visibleProducts}
                cartItems={cartItems}
                onAdd={addToCart}
                onSelect={setSelectedId}
                onReset={() =>
                  setFilters(initialFilters)
                }
              />
            </>
          )}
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
