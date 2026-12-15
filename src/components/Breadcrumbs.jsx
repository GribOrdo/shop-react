import { Link } from 'react-router'

function Breadcrumbs({ product }) {
    return (
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
            <Link to="/">Каталог</Link><span>/</span>
            <Link to={`/category/${encodeURIComponent(product.category)}`}>{product.category}</Link><span>/</span>
            <span aria-current="page">{product.title}</span>
        </nav>
    )
}

export default Breadcrumbs
