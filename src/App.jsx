import Header from './components/Header.jsx'
import ProductList from './components/ProductList.jsx'
import Footer from './components/Footer.jsx'
import { products } from './data/products.js'
import './App.css'

function App() {
  const shopName = 'ТехноМаркет'

  const availableCount = products.filter(
    product => product.stock > 0
  ).length

  const sortedProducts = products.toSorted(
    (a, b) => a.price - b.price
  )

  return (
    <>
      <Header
        shopName={shopName}
        productCount={products.length}
        availableCount={availableCount}
      />

      <main>
        <ProductList products={sortedProducts} />
      </main>

      <Footer
        shopName={shopName}
        year={new Date().getFullYear()}
      />
    </>
  )
}

export default App
