import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { Link, useNavigate } from 'react-router'
import Cart from '../components/Cart.jsx'
import CartIssues from '../components/CartIssues.jsx'
import CatalogStatus from '../components/CatalogStatus.jsx'
import { useCart } from '../context/CartContext.js'
import { useCatalog } from '../context/CatalogContext.js'

function CartPage() {
    useDocumentTitle('Корзина')
    const { lines, total, changeQuantity, setQuantity, removeFromCart, clearCart,
        missingItems, isSubmitting } = useCart()
    const { status } = useCatalog()
    const navigate = useNavigate()
    if (status !== 'success') return <CatalogStatus />
    return (
        <div className="narrow">
            <CartIssues />
            <Cart lines={lines} total={total} onChangeQuantity={changeQuantity}
                onSetQuantity={setQuantity} onRemove={removeFromCart} onClear={clearCart}
                onCheckout={() => {
                    if (!isSubmitting && missingItems.length === 0) navigate('/checkout')
                }} />
            <p><Link to="/">← Продолжить покупки</Link></p>
        </div>
    )
}

export default CartPage
