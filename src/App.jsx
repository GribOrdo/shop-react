import { lazy } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import CatalogPage from './pages/CatalogPage.jsx'
import ProductPage from './pages/ProductPage.jsx'
import CartPage from './pages/CartPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import './App.css'
import './Router.css'

const CheckoutPage = lazy(() => import('./pages/CheckoutPage.jsx'))
const OrderPage = lazy(() => import('./pages/OrderPage.jsx'))

function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route index element={<CatalogPage />} />
                <Route path="products/:productId" element={<ProductPage />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="orders/:orderId" element={<OrderPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    )
}

export default App
