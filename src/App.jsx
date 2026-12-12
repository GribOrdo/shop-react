import { useState } from 'react'
import Header from './components/Header.jsx'
import ProductList from './components/ProductList.jsx'
import Footer from './components/Footer.jsx'
import { products } from './data/products.js'
import './App.css'

function App() {
  const shopName = 'ТехноМаркет'

  const [cartItems, setCartItems] = useState([])

  const availableCount = products.filter(
    product => product.stock > 0
  ).length

  const sortedProducts = products.toSorted(
    (a, b) => a.price - b.price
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

  return (
    <>
      <Header
        shopName={shopName}
        productCount={products.length}
        availableCount={availableCount}
        cartCount={cartCount}
        cartTotal={cartTotal}
      />

      <main>
        <ProductList
          products={sortedProducts}
          cartItems={cartItems}
          onAdd={addToCart}
        />
      </main>

      <Footer
        shopName={shopName}
        year={new Date().getFullYear()}
      />
    </>
  )
}

export default App
