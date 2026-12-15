import { useEffect, useReducer, useRef, useState } from 'react'
import { CartContext } from './CartContext.js'
import { useCatalog } from './CatalogContext.js'
import { cartReducer } from '../utils/cartReducer.js'
import { loadCart, saveCart } from '../utils/cartStorage.js'
import { calculatePromoDiscount, isValidPromo } from '../utils/promo.js'
import { fetchProducts, createOrder, updateProductStock } from '../api.js'

function CartProvider({ children }) {
    const { products, status, setProducts } = useCatalog()
    const [cartItems, dispatch] = useReducer(cartReducer, [], loadCart)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [stockWarning, setStockWarning] = useState(null)
    const busy = useRef(false)

    useEffect(() => {
        saveCart(cartItems)
    }, [cartItems])

    const lines = cartItems.map(item => ({
        ...item,
        product: products.find(product => product.id === item.productId),
    })).filter(line => line.product !== undefined)

    const missingItems = status === 'success'
        ? cartItems.filter(item => !products.some(p => p.id === item.productId))
        : []

    const count = lines.reduce((sum, line) => sum + line.quantity, 0)
    const total = lines.reduce((sum, line) =>
        sum + line.product.price * line.quantity, 0)

    function getQuantity(productId) {
        return cartItems.find(item => item.productId === productId)?.quantity ?? 0
    }

    function addToCart(productId) {
        if (busy.current || status !== 'success') return
        const product = products.find(p => p.id === productId)
        if (!product || product.stock <= 0) return
        dispatch({ type: 'add', productId, stock: product.stock })
    }

    function changeQuantity(productId, delta) {
        if (busy.current) return
        const product = products.find(p => p.id === productId)
        if (!product) return
        dispatch({ type: 'change', productId, delta, stock: product.stock })
    }

    function setQuantity(productId, quantity) {
        if (busy.current) return
        const product = products.find(p => p.id === productId)
        if (!product || product.stock <= 0) return
        dispatch({ type: 'set', productId, quantity, stock: product.stock })
    }

    function removeFromCart(productId) {
        if (!busy.current) dispatch({ type: 'remove', productId })
    }

    function clearCart() {
        if (!busy.current) dispatch({ type: 'clear' })
    }

    // Корзину очищает вызывающая страница после успешного сохранения заказа.
    async function placeOrder(customer) {
        if (busy.current) throw new Error('Заказ уже отправляется.')
        if (status !== 'success' || cartItems.length === 0) {
            throw new Error('Каталог ещё не загружен или корзина пуста.')
        }
        busy.current = true
        setIsSubmitting(true)
        setStockWarning(null)

        try {
            const fresh = await fetchProducts()
            const errors = []
            const orderLines = []

            for (const item of cartItems) {
                const product = fresh.find(p => p.id === item.productId)
                if (!product) {
                    errors.push(`Товар с ID ${item.productId} больше недоступен.`)
                    continue
                }
                if (item.quantity > product.stock) {
                    errors.push(`${product.title}: осталось ${product.stock} шт., в корзине ${item.quantity} шт.`)
                }
                orderLines.push({ ...item, product })
            }

            setProducts(fresh)
            if (errors.length > 0) throw new Error(errors.join(' '))

            const pricesChanged = orderLines.some(line => {
                const previous = lines.find(p => p.productId === line.productId)
                return !previous || previous.product.price !== line.product.price
            })
            if (pricesChanged) {
                throw new Error('Цены изменились. Проверьте сумму и подтвердите заказ повторно.')
            }

            const promoCode = (customer.promo ?? '').trim().toUpperCase()
            if (promoCode && !isValidPromo(promoCode)) {
                throw new Error('Недействительный промокод.')
            }
            const subtotal = orderLines.reduce((sum, line) =>
                sum + line.product.price * line.quantity, 0)
            const discount = calculatePromoDiscount(subtotal, promoCode)

            const order = await createOrder({
                customer,
                items: orderLines.map(line => ({
                    productId: line.productId,
                    title: line.product.title,
                    price: line.product.price,
                    quantity: line.quantity,
                })),
                promoCode, subtotal, discount,
                total: subtotal - discount,
                createdAt: new Date().toISOString(),
            })

            // json-server: POST и PATCH не являются одной транзакцией.
            const results = await Promise.allSettled(orderLines.map(line =>
                updateProductStock(line.productId, line.product.stock - line.quantity)))
            const updated = results.filter(r => r.status === 'fulfilled').map(r => r.value)
            setProducts(prev => prev.map(p => updated.find(u => u.id === p.id) ?? p))

            if (results.some(r => r.status === 'rejected')) {
                setStockWarning({
                    orderId: order.id,
                    message: 'Заказ сохранён, но не все остатки обновлены. Проверьте сервер; не отправляйте заказ повторно.',
                })
            }
            return order
        } finally {
            busy.current = false
            setIsSubmitting(false)
        }
    }

    return (
        <CartContext.Provider value={{
            cartItems, lines, count, total, missingItems, getQuantity,
            addToCart, changeQuantity, setQuantity, removeFromCart, clearCart,
            placeOrder, isSubmitting, stockWarning,
        }}>
            {children}
        </CartContext.Provider>
    )
}

export default CartProvider
