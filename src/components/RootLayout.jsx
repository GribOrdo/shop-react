import CatalogProvider from '../context/CatalogProvider.jsx'
import CartProvider from '../context/CartProvider.jsx'
import Layout from './Layout.jsx'

function RootLayout() {
    return (
        <CatalogProvider>
            <CartProvider><Layout /></CartProvider>
        </CatalogProvider>
    )
}

export default RootLayout
