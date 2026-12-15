const KEY = 'technomarket-recent'

export function loadRecent() {
    try {
        const data = JSON.parse(localStorage.getItem(KEY) ?? '[]')
        return Array.isArray(data)
            ? [...new Set(data.filter(id => typeof id === 'string'))].slice(0, 4)
            : []
    } catch { return [] }
}

export function rememberProduct(productId) {
    const id = String(productId)
    try {
        const ids = [id, ...loadRecent().filter(previous => previous !== id)].slice(0, 4)
        localStorage.setItem(KEY, JSON.stringify(ids))
    } catch { console.warn('Не удалось сохранить историю просмотра') }
}
