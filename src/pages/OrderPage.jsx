import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { Link, useParams } from 'react-router'
import { fetchOrder } from '../api.js'
import { useFetch } from '../hooks/useFetch.js'
import { useCart } from '../context/CartContext.js'
import { formatPrice } from '../utils/format.js'

function OrderPage() {
    const { orderId } = useParams()
    const { stockWarning } = useCart()
    const { data: order, error, errorStatus, isLoading, reload } = useFetch(fetchOrder, [orderId])
    useDocumentTitle(isLoading ? 'Загрузка заказа' : errorStatus === 404 ? 'Заказ не найден' : error ? 'Ошибка загрузки' : `Заказ №${order.id}`)
    if (isLoading) return <p className="empty">Загрузка заказа…</p>
    if (error) return (
        <section className="details narrow">
            <h2>{errorStatus === 404 ? 'Заказ не найден' : 'Ошибка загрузки'}</h2>
            {errorStatus !== 404 && <>
                <p className="error">{error}</p>
                <button type="button" onClick={reload}>Повторить</button>
            </>}
            <p><Link to="/">← Каталог</Link></p>
        </section>
    )
    const subtotal = order.subtotal ?? order.items.reduce((s, item) => s + item.price * item.quantity, 0)
    return (
        <section className="details narrow">
            <h2>Заказ №{order.id}</h2>
            <p className="success">Спасибо, {order.customer.name}! Заказ оформлен.</p>
            {stockWarning?.orderId === order.id && <p className="load-error">{stockWarning.message}</p>}
            <table className="order-items">
                <thead><tr><th>Товар</th><th>Количество</th><th>Сумма</th></tr></thead>
                <tbody>{order.items.map(item => (
                    <tr key={item.productId}>
                        <td>{item.title}</td><td>{item.quantity} шт.</td>
                        <td>{formatPrice(item.price * item.quantity)}</td>
                    </tr>
                ))}</tbody>
            </table>
            <p>Стоимость товаров: {formatPrice(subtotal)}</p>
            {order.promoCode && <p>Промокод: {order.promoCode}</p>}
            {(order.discount ?? 0) > 0 && <p className="promo-discount">Скидка: {formatPrice(order.discount)}</p>}
            <p className="cart-total">Итого: {formatPrice(order.total)}</p>
            <Link to="/">← Продолжить покупки</Link>
        </section>
    )
}

export default OrderPage
