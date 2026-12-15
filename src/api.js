const API_URL = 'http://localhost:3001'

async function request(path, options) {
    let response
    try {
        response = await fetch(API_URL + path, options)
    } catch (error) {
        if (error.name === 'AbortError') throw error
        throw new Error('Сервер недоступен. Проверьте, что запущен npm run api')
    }
    if (!response.ok) {
        const error = new Error(`Сервер ответил ошибкой ${response.status}`)
        error.status = response.status
        throw error
    }
    return response.json()
}

export function fetchProducts(options) {
    return request('/products', options)
}
export function fetchProduct(id, options) {
    return request(`/products/${encodeURIComponent(id)}`, options)
}
export function fetchProductsByCategory(category, options) {
    return request(`/products?category=${encodeURIComponent(category)}`, options)
}
export function searchProducts(query, options) {
    return request(`/products?title:contains=${encodeURIComponent(query)}`, options)
}
export function fetchOrder(id, options) {
    return request(`/orders/${encodeURIComponent(id)}`, options)
}
export function createOrder(order) {
    return request('/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
    })
}
export function updateProductStock(id, stock) {
    return request(`/products/${encodeURIComponent(id)}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock }),
    })
}
