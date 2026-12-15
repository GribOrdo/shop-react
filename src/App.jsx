import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import CatalogResults from './components/CatalogResults.jsx'
import ProductDetails from './components/ProductDetails.jsx'
import Cart from './components/Cart.jsx'
import CartIssues from './components/CartIssues.jsx'
import CheckoutForm from './components/CheckoutForm.jsx'
import { useCatalog } from './context/CatalogContext.js'
import { useCart } from './context/CartContext.js'
import { loadFilters, saveFilters } from './utils/filterStorage.js'
import { formatPrice } from './utils/format.js'
import './App.css'

const initialFilters = { query: '', category: '', onlyInStock: false, sort: 'price-asc' }

function App() {
    const { products, status } = useCatalog()
    const { lines, count, total, getQuantity, addToCart, changeQuantity, setQuantity,
        removeFromCart, clearCart, placeOrder, isSubmitting, stockWarning } = useCart()
    const [filters, setFilters] = useState(() => loadFilters(initialFilters))
    const [selectedId, setSelectedId] = useState(null)
    const [isCheckout, setIsCheckout] = useState(false)
    const [lastOrder, setLastOrder] = useState(null)
    const [submitError, setSubmitError] = useState(null)

    useEffect(() => { saveFilters(filters) }, [filters])
    useEffect(() => {
        document.title = count > 0 ? `(${count}) ТехноМаркет` : 'ТехноМаркет'
    }, [count])

    async function submit(customer) {
        setSubmitError(null)
        try {
            const order = await placeOrder(customer)
            setLastOrder(order)
            setIsCheckout(false)
            clearCart()
        } catch (error) {
            setSubmitError(error.message)
        }
    }

    return (
        <>
            <Header />
            <main className="layout">
                <div>
                    {status === 'success' && selectedId !== null && (
                        <ProductDetails productId={selectedId}
                            stock={products.find(p => p.id === selectedId)?.stock}
                            inCart={getQuantity(selectedId)} onAdd={addToCart}
                            onSelect={setSelectedId} onClose={() => setSelectedId(null)} />
                    )}
                    <CatalogResults filters={filters} onSelect={setSelectedId}
                        onChange={(name, value) => setFilters(prev => ({ ...prev, [name]: value }))}
                        onReset={() => setFilters(initialFilters)} />
                </div>
                <aside>
                    {lastOrder && <p className="success">Спасибо, {lastOrder.customer.name}!
                        Заказ №{lastOrder.id} на {formatPrice(lastOrder.total)} оформлен.</p>}
                    {stockWarning && <p className="load-error">{stockWarning.message}</p>}
                    <CartIssues />
                    {isCheckout && (lines.length > 0 || isSubmitting) ? (
                        <CheckoutForm total={total} isSubmitting={isSubmitting}
                            submitError={submitError} onSubmit={submit}
                            onCancel={() => { setIsCheckout(false); setSubmitError(null) }} />
                    ) : (
                        <Cart lines={lines} total={total} onChangeQuantity={changeQuantity}
                            onSetQuantity={setQuantity} onRemove={removeFromCart} onClear={clearCart}
                            onCheckout={() => { setSubmitError(null); setIsCheckout(true) }} />
                    )}
                </aside>
            </main>
            <Footer shopName="ТехноМаркет" year={new Date().getFullYear()} />
        </>
    )
}

export default App
