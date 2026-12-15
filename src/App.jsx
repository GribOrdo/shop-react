import { lazy } from 'react'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import RootLayout from './components/RootLayout.jsx'
import CatalogPage from './pages/CatalogPage.jsx'
import ProductPage from './pages/ProductPage.jsx'
import ProductErrorPage from './pages/ProductErrorPage.jsx'
import CartPage from './pages/CartPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import { fetchProduct } from './api.js'
import './App.css'
import './Router.css'

const CheckoutPage = lazy(() => import('./pages/CheckoutPage.jsx'))
const OrderPage = lazy(() => import('./pages/OrderPage.jsx'))

async function productLoader({ params, request }) {
    try {
        return await fetchProduct(params.productId, { signal: request.signal })
    } catch (error) {
        if (error.name === 'AbortError') throw error
        throw new Response(error.message, { status: error.status ?? 503 })
    }
}

const router = createBrowserRouter([
    {
        element: <RootLayout />,
        hydrateFallbackElement: <p className="empty">Загрузка страницы…</p>,
        children: [
            { index: true, element: <CatalogPage /> },
            { path: 'category/:name', element: <CatalogPage /> },
            { path: 'products/:productId', element: <ProductPage />,
                loader: productLoader, errorElement: <ProductErrorPage /> },
            { path: 'cart', element: <CartPage /> },
            { path: 'checkout', element: <CheckoutPage /> },
            { path: 'orders/:orderId', element: <OrderPage /> },
            { path: '*', element: <NotFoundPage /> },
        ],
    },
])

function App() {
    return <RouterProvider router={router} />
}

export default App
