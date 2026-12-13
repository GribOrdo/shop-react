import { useState, useReducer, useEffect } from 'react'

import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import ProductList from './components/ProductList.jsx'
import ProductDetails from './components/ProductDetails.jsx'
import ProductSkeleton from './components/ProductSkeleton.jsx'
import Cart from './components/Cart.jsx'
import Filters from './components/Filters.jsx'
import CheckoutForm from './components/CheckoutForm.jsx'

import {
  fetchProducts,
  createOrder,
  updateProductStock
} from './api.js'

import {
  filterProducts,
  sortProducts
} from './utils/catalog.js'

import {
  loadCart,
  saveCart
} from './utils/cartStorage.js'

import {
  loadFilters,
  saveFilters
} from './utils/filterStorage.js'

import { cartReducer } from './utils/cartReducer.js'
import { calculatePromoDiscount } from './utils/promo.js'
import { formatPrice } from './utils/format.js'

import { useFetch } from './hooks/useFetch.js'
import { useDebouncedSearch } from './hooks/useDebouncedSearch.js'

import './App.css'

const initialFilters = {
  query: '',
  category: '',
  onlyInStock: false,
  sort: 'price-asc',
}

function App() {
  const shopName = 'ТехноМаркет'

  const {
    data: catalog,
    error: loadError,
    isLoading,
    reload,
    setData: setCatalog,
  } = useFetch(fetchProducts, [], [])

  const status = isLoading
    ? 'loading'
    : loadError
      ? 'error'
      : 'success'

  const [cartItems, dispatch] = useReducer(
    cartReducer,
    [],
    loadCart
  )

  const [filters, setFilters] = useState(
    () => loadFilters(initialFilters)
  )

  const [selectedId, setSelectedId] = useState(null)
  const [isCheckout, setIsCheckout] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [stockUpdateError, setStockUpdateError] = useState(null)
  const [lastOrder, setLastOrder] = useState(null)

  const {
    ids: searchIds,
    error: searchError,
    isLoading: searchLoading,
    reload: retrySearch,
    reset: resetSearch,
  } = useDebouncedSearch(filters.query)

  useEffect(() => {
    saveCart(cartItems)
  }, [cartItems])

  useEffect(() => {
    saveFilters(filters)
  }, [filters])

  const categories = [
    ...new Set(
      catalog.map(product => product.category)
    )
  ].toSorted()

  const availableCount = catalog.filter(
    product => product.stock > 0
  ).length

  const searchQuery = filters.query.trim()

  const matchedProducts = searchQuery === ''
    ? catalog
    : catalog.filter(product =>
      searchIds.includes(product.id)
    )

  const visibleProducts = sortProducts(
    filterProducts(matchedProducts, {
      ...filters,
      query: '',
    }),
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
    (sum, line) =>
      sum + line.product.price * line.quantity,
    0
  )

  useEffect(() => {
    document.title = cartCount > 0
      ? `(${cartCount}) ТехноМаркет`
      : 'ТехноМаркет'
  }, [cartCount])

  function retryLoad() {
    reload()
  }

  function getQuantity(productId) {
    const item = cartItems.find(
      item => item.productId === productId
    )

    return item ? item.quantity : 0
  }

  function updateFilter(name, value) {
    if (
      name === 'query' &&
      value.trim() !== searchQuery
    ) {
      resetSearch()
    }

    setFilters(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  function resetFilters() {
    resetSearch()
    setFilters(initialFilters)
  }

  function addToCart(productId) {
    if (isSubmitting) {
      return
    }

    const product = catalog.find(
      product => product.id === productId
    )

    if (!product || product.stock <= 0) {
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
    if (isSubmitting) {
      return
    }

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
    if (isSubmitting) {
      return
    }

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
    if (isSubmitting) {
      return
    }

    dispatch({
      type: 'remove',
      productId,
    })
  }

  function clearCart() {
    if (isSubmitting) {
      return
    }

    dispatch({
      type: 'clear',
    })

    setIsCheckout(false)
    setSubmitError(null)
  }

  async function placeOrder(customer) {
    if (
      isSubmitting ||
      cartLines.length === 0 ||
      status !== 'success'
    ) {
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)
    setStockUpdateError(null)

    try {
      const freshCatalog = await fetchProducts()

      const errors = []

      const orderLines = cartItems
        .map(item => {
          const product = freshCatalog.find(
            product =>
              product.id === item.productId
          )

          if (!product) {
            errors.push(
              `Товар с ID ${item.productId} больше недоступен.`
            )

            return null
          }

          if (item.quantity > product.stock) {
            errors.push(
              `${product.title}: осталось ${product.stock} шт., в корзине ${item.quantity} шт.`
            )
          }

          return {
            ...item,
            product,
          }
        })
        .filter(line => line !== null)

      if (orderLines.length === cartItems.length) {
        setCatalog(freshCatalog)
      }

      if (errors.length > 0) {
        throw new Error(errors.join(' '))
      }

      const pricesChanged = orderLines.some(line => {
        const previous = cartLines.find(
          item =>
            item.productId === line.productId
        )

        return !previous ||
          previous.product.price !== line.product.price
      })

      if (pricesChanged) {
        throw new Error(
          'Цены товаров изменились. Проверьте новую сумму и подтвердите заказ повторно.'
        )
      }

      const subtotal = orderLines.reduce(
        (sum, line) =>
          sum + line.product.price * line.quantity,
        0
      )

      const discount = calculatePromoDiscount(
        subtotal,
        customer.promo
      )

      const order = await createOrder({
        customer,

        items: orderLines.map(line => ({
          productId: line.productId,
          title: line.product.title,
          price: line.product.price,
          quantity: line.quantity,
        })),

        promoCode: customer.promo
          .trim()
          .toUpperCase(),

        subtotal,

        discount,

        total: subtotal - discount,

        createdAt: new Date().toISOString(),
      })

      console.log('Новый заказ:', order)

      const results = await Promise.allSettled(
        orderLines.map(line =>
          updateProductStock(
            line.productId,
            line.product.stock - line.quantity
          )
        )
      )

      const updatedProducts = results
        .filter(result =>
          result.status === 'fulfilled'
        )
        .map(result => result.value)

      setCatalog(prev =>
        prev.map(product =>
          updatedProducts.find(
            updated => updated.id === product.id
          ) ?? product
        )
      )

      if (results.some(
        result => result.status === 'rejected'
      )) {
        setStockUpdateError(
          'Заказ сохранён, но не все остатки удалось обновить. Проверьте данные на сервере.'
        )
      }

      setLastOrder(order)

      dispatch({
        type: 'clear',
      })

      setIsCheckout(false)
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      setIsSubmitting(false)
    }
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
            <ProductSkeleton />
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
                    product =>
                      product.id === selectedId
                  )?.stock}

                  inCart={getQuantity(selectedId)}

                  onAdd={addToCart}
                  onSelect={setSelectedId}

                  onClose={() =>
                    setSelectedId(null)
                  }
                />
              )}

              <Filters
                filters={filters}
                categories={categories}
                onChange={updateFilter}
                onReset={resetFilters}
              />

              {searchLoading ? (
                <ProductSkeleton />
              ) : searchError ? (
                <div className="load-error">
                  <p>
                    Ошибка поиска:
                    {' '}{searchError}
                  </p>

                  <button
                    type="button"
                    onClick={retrySearch}
                  >
                    Повторить
                  </button>
                </div>
              ) : (
                <>
                  <p className="results-count">
                    Найдено {visibleProducts.length}
                    {' '}из {catalog.length}
                  </p>

                  <ProductList
                    products={visibleProducts}
                    cartItems={cartItems}
                    onAdd={addToCart}
                    onSelect={setSelectedId}
                    onReset={resetFilters}
                  />
                </>
              )}
            </>
          )}
        </div>

        <aside>
          {lastOrder && (
            <p className="success">
              Спасибо, {lastOrder.customer.name}!
              Заказ №{lastOrder.id} на{' '}
              {formatPrice(lastOrder.total)} оформлен.
            </p>
          )}

          {stockUpdateError && (
            <div className="load-error">
              {stockUpdateError}
            </div>
          )}

          {isCheckout && cartLines.length > 0 ? (
            <CheckoutForm
              total={cartTotal}
              isSubmitting={isSubmitting}
              submitError={submitError}
              onSubmit={placeOrder}

              onCancel={() => {
                setIsCheckout(false)
                setSubmitError(null)
              }}
            />
          ) : (
            <Cart
              lines={cartLines}
              total={cartTotal}

              onChangeQuantity={changeQuantity}
              onSetQuantity={setQuantity}
              onRemove={removeFromCart}
              onClear={clearCart}

              onCheckout={() => {
                if (status === 'success') {
                  setSubmitError(null)
                  setIsCheckout(true)
                }
              }}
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
