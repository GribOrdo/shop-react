import { Link, NavLink } from 'react-router'
import { useCatalog } from '../context/CatalogContext.js'
import { useCart } from '../context/CartContext.js'
import { formatPrice } from '../utils/format.js'

function Header() {
    const { products } = useCatalog()
    const { count, total } = useCart()
    const availableCount = products.filter(p => p.stock > 0).length
    const categories = [...new Set(products.map(p => p.category))].toSorted()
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
            <nav className="nav category-nav" aria-label="Категории товаров">
                {categories.map(category => (
                    <NavLink key={category} to={`/category/${encodeURIComponent(category)}`} end>
                        {category}
                    </NavLink>
                ))}
            </nav>
        </header>
    )
}

export default Header
