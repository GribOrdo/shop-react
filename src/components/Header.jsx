import { Link, NavLink } from 'react-router'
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
                <Link to="/" className="brand">ТехноМаркет</Link>
                <p>Товаров в каталоге: {products.length}</p>
                <p>Товаров в наличии: {availableCount}</p>
            </div>
            <nav className="nav" aria-label="Главное меню">
                <NavLink to="/" end>Каталог</NavLink>
                <NavLink to="/cart">
                    {count > 0 ? `Корзина: ${count} шт. на ${formatPrice(total)}` : 'Корзина'}
                </NavLink>
            </nav>
        </header>
    )
}

export default Header
