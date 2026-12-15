import { Link } from 'react-router'
import { defaultFilters, filtersToSearchParams } from '../utils/catalog.js'

function Breadcrumbs({ product }) {
    const params = new URLSearchParams(filtersToSearchParams({ ...defaultFilters, category: product.category }))
    return (
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
            <Link to="/">Каталог</Link><span>/</span>
            <Link to={`/?${params.toString()}`}>{product.category}</Link><span>/</span>
            <span aria-current="page">{product.title}</span>
        </nav>
    )
}

export default Breadcrumbs
