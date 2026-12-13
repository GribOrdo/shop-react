function ProductSkeleton() {
  return (
    <section
      className="product-list"
      role="status"
      aria-label="Загрузка каталога"
    >
      {Array.from(
        { length: 6 },
        (_, index) => (
          <article
            key={index}
            className="card skeleton-card"
          >
            <div className="skeleton skeleton-category" />

            <div className="skeleton skeleton-title" />

            <div className="skeleton skeleton-price" />

            <div className="skeleton skeleton-stock" />

            <div className="skeleton skeleton-button" />
          </article>
        )
      )}
    </section>
  )
}

export default ProductSkeleton
