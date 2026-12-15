import { useLoaderData } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import ProductView from '../components/ProductView.jsx'

function ProductPage() {
    const product = useLoaderData()
    useDocumentTitle(product.title)
    return <ProductView product={product} />
}

export default ProductPage
