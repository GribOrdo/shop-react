const CART_KEY = 'technomarket-cart'

export function loadCart() {
  try {
    const saved = localStorage.getItem(CART_KEY)

    if (!saved) {
      return []
    }

    const items = JSON.parse(saved)

    if (!Array.isArray(items)) {
      return []
    }

    const validItems = new Map()

    for (const item of items) {
      if (
        !item ||
        !['string', 'number'].includes(
          typeof item.productId
        ) ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        continue
      }

      const productId = String(item.productId)

      validItems.set(productId, {
        productId,
        quantity: item.quantity,
      })
    }

    return [...validItems.values()]
  } catch {
    return []
  }
}

export function saveCart(cartItems) {
  try {
    localStorage.setItem(
      CART_KEY,
      JSON.stringify(cartItems)
    )
  } catch {
    console.warn(
      'Не удалось сохранить корзину'
    )
  }
}
