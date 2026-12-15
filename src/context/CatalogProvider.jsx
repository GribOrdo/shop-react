import { CatalogContext } from './CatalogContext.js'
import { useFetch } from '../hooks/useFetch.js'
import { fetchProducts } from '../api.js'

function CatalogProvider({ children }) {
    const { data: products, error, isLoading, reload, setData } =
        useFetch(fetchProducts, [], [])

    const status = isLoading ? 'loading' : error ? 'error' : 'success'

    return (
        <CatalogContext.Provider value={{
            products, status, error, retry: reload, setProducts: setData,
        }}>
            {children}
        </CatalogContext.Provider>
    )
}

export default CatalogProvider
