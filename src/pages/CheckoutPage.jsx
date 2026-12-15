import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import CatalogStatus from '../components/CatalogStatus.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'
import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'

function CheckoutPage() {
    useDocumentTitle('Оформление заказа')
    const { lines, total, cartItems, missingItems, clearCart, placeOrder, isSubmitting } = useCart()
    const { status } = useCatalog()
    const navigate = useNavigate()
    const [submitError, setSubmitError] = useState(null)
    const [placedOrderId, setPlacedOrderId] = useState(null)

    async function submit(customer) {
        setSubmitError(null)
        try {
            const order = await placeOrder(customer)
            // Сначала запоминаем ID, только потом очищаем корзину.
            setPlacedOrderId(order.id)
            clearCart()
        } catch (error) {
            setSubmitError(error.message)
        }
    }

    if (placedOrderId !== null) return <Navigate to={`/orders/${placedOrderId}`} replace />
    if (status !== 'success') return <CatalogStatus />
    if (cartItems.length === 0 && !isSubmitting) return <Navigate to="/cart" replace />
    if (missingItems.length > 0) {
        return <section className="details narrow">
            <h2>Проверьте корзину</h2>
            <p className="error">{submitError ?? 'В корзине есть недоступные товары.'}</p>
            <Link to="/cart">← Вернуться в корзину</Link>
        </section>
    }
    return (
        <div className="narrow">
            <CheckoutForm total={total} isSubmitting={isSubmitting} submitError={submitError}
                onSubmit={submit} onCancel={() => navigate('/cart')} />
        </div>
    )
}

export default CheckoutPage
