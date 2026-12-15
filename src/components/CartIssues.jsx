import { useCart } from '../context/CartContext.js'

function CartIssues() {
    const { missingItems, removeFromCart, isSubmitting } = useCart()
    if (missingItems.length === 0) return null
    return (
        <div className="load-error">
            <p>Некоторые товары больше недоступны. Удалите их перед оформлением.</p>
            {missingItems.map(item => (
                <p key={item.productId}>
                    Товар ID {item.productId}{' '}
                    <button type="button" className="secondary" disabled={isSubmitting}
                        onClick={() => removeFromCart(item.productId)}>Удалить</button>
                </p>
            ))}
        </div>
    )
}

export default CartIssues
