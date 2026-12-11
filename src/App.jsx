import Header from './components/Header.jsx'
import ProductList from './components/ProductList.jsx'
import Footer from './components/Footer.jsx'
import { products } from './data/products.js'
import './App.css'

function App() {
  const availableCount = products.filter(
    product => product.stock > 0
  ).length

  return (
    <>
      <Header
        shopName="ТехноМаркет"
        productCount={products.length}
        availableCount={availableCount}
      />

      <main>
        <ProductList products={products} />
      </main>

      <Footer
        shopName="ТехноМаркет"
        year={new Date().getFullYear()}
      />
    </>
  )
}

export default App
