export function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      if (action.stock <= 0) {
        return state
      }

      const existing = state.find(
        item => item.productId === action.productId
      )

      if (existing) {
        if (existing.quantity >= action.stock) {
          return state
        }

        return state.map(item =>
          item.productId === action.productId
            ? {
              ...item,
              quantity: item.quantity + 1
            }
            : item
        )
      }

      return [
        ...state,
        {
          productId: action.productId,
          quantity: 1
        }
      ]
    }

    case 'change': {
      return state
        .map(item =>
          item.productId === action.productId
            ? {
              ...item,
              quantity: Math.min(
                action.stock,
                item.quantity + action.delta
              )
            }
            : item
        )
        .filter(item => item.quantity > 0)
    }

    case 'set': {
      if (action.stock <= 0) {
        return state
      }

      const number = Number(action.quantity)

      if (!Number.isFinite(number)) {
        return state
      }

      const quantity = Math.min(
        action.stock,
        Math.max(1, Math.trunc(number))
      )

      return state.map(item =>
        item.productId === action.productId
          ? {
            ...item,
            quantity
          }
          : item
      )
    }

    case 'remove': {
      return state.filter(
        item => item.productId !== action.productId
      )
    }

    case 'clear': {
      return []
    }

    default: {
      return state
    }
  }
}
