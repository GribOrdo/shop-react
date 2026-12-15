import { Link, isRouteErrorResponse, useRouteError, useRevalidator } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

function ProductErrorPage() {
    const error = useRouteError()
    const revalidator = useRevalidator()
    const notFound = isRouteErrorResponse(error) && error.status === 404
    const title = notFound ? 'Товар не найден' : 'Ошибка загрузки'
    useDocumentTitle(title)
    return (
        <section className="details narrow">
            <h2>{title}</h2>
            {!notFound && <>
                <p className="error">{isRouteErrorResponse(error) ? String(error.data) : error?.message}</p>
                <button type="button" disabled={revalidator.state !== 'idle'}
                    onClick={() => revalidator.revalidate()}>Повторить</button>
            </>}
            <p><Link to="/">← Каталог</Link></p>
        </section>
    )
}

export default ProductErrorPage
