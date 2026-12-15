import { useCatalog } from '../context/CatalogContext.js'
import { useCart } from '../context/CartContext.js'
import { formatPrice } from '../utils/format.js'

function Header() {
    const { products } = useCatalog()
    const { count, total } = useCart()
    const availableCount = products.filter(p => p.stock > 0).length
    return (
        <header className="header">
            <div>
                <h1>ТехноМаркет</h1>
                <p>Товаров в каталоге: {products.length}</p>
                <p>Товаров в наличии: {availableCount}</p>
            </div>
            <div className="header-cart">
                {count > 0 ? `Корзина: ${count} шт. на ${formatPrice(total)}` : 'Корзина пуста'}
            </div>
        </header>
    )
}

export default Header
