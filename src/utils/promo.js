export const PROMO_CODE = 'STUDENT10'
export const PROMO_PERCENT = 10

export function isValidPromo(code) {
  return code.trim().toUpperCase() === PROMO_CODE
}

export function calculatePromoDiscount(total, code) {
  if (!isValidPromo(code)) {
    return 0
  }

  return Math.round(total * PROMO_PERCENT) / 100
}
