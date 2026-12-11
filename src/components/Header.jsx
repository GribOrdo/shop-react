function Header({ shopName, productCount }) {
    return (
        <header className="header">
            <h1>{shopName}</h1>
            <p>Товар в каталоге: {productCount}</p>
        </header>
    )
}

export default Header
