import { useState } from 'react'
import Header from './components/Header.jsx'
import ProductList from './components/ProductList.jsx'
import Footer from './components/Footer.jsx'
import Cart from './components/Cart.jsx'
import Filters from './components/Filters.jsx'
import { products } from './data/products.js'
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

  const [cartItems, setCartItems] = useState([])
  const [filters, setFilters] = useState(initialFilters)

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

    if (!product || product.stock <= 0) {
      return
    }

    setCartItems(prev => {
      const existing = prev.find(
        item => item.productId === productId
      )

      if (existing) {
        if (existing.quantity >= product.stock) {
          return prev
        }

        return prev.map(item =>
          item.productId === productId
            ? {
              ...item,
              quantity: item.quantity + 1
            }
            : item
        )
      }

      return [...prev, { productId, quantity: 1 }]
    })
  }

  function changeQuantity(productId, delta) {
    const product = products.find(
      product => product.id === productId
    )

    if (!product) {
      return
    }

    setCartItems(prev =>
      prev
        .map(item =>
          item.productId === productId
            ? {
              ...item,
              quantity: Math.min(
                product.stock,
                item.quantity + delta
              )
            }
            : item
        )
        .filter(item => item.quantity > 0)
    )
  }

  function removeFromCart(productId) {
    setCartItems(prev =>
      prev.filter(
        item => item.productId !== productId
      )
    )
  }

  function clearCart() {
    setCartItems([])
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
            onReset={() =>
              setFilters(initialFilters)
            }
          />

          <ProductList
            products={visibleProducts}
            cartItems={cartItems}
            onAdd={addToCart}
          />
        </div>

        <aside>
          <Cart
            lines={cartLines}
            total={cartTotal}
            onChangeQuantity={changeQuantity}
            onRemove={removeFromCart}
            onClear={clearCart}
            onCheckout={() =>
              console.log('Оформление заказа сделаем в части 7')
            }
          />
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
