function Pagination({ page, pageCount, onChange }) {
    if (pageCount <= 1) return null
    return (
        <nav className="pagination" aria-label="Страницы каталога">
            <button type="button" className="secondary" disabled={page === 1}
                onClick={() => onChange(page - 1)}>←</button>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map(number => (
                <button type="button" key={number} aria-current={page === number ? 'page' : undefined}
                    onClick={() => onChange(number)}>{number}</button>
            ))}
            <button type="button" className="secondary" disabled={page === pageCount}
                onClick={() => onChange(page + 1)}>→</button>
        </nav>
    )
}

export default Pagination
