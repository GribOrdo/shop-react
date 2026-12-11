function Header({ shopName, productCount, availableCount }) {
  return (
    <header className="header">
      <h1>{shopName}</h1>

      <p>
        Товаров в каталоге: {productCount}
      </p>

      <p>
        Товаров в наличии: {availableCount}
      </p>
    </header>
  )
}

export default Header
