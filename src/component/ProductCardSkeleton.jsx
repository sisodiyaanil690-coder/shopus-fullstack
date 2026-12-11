import "./ProductCardSkeleton.css";

function ProductCardSkeleton({ columnClass }) {
  return (
    <div className={columnClass} aria-hidden="true">
      <div className="product-wrapper product-card-skeleton">
        <div className="product-img w-100">
          <div className="product-skeleton-shimmer product-card-skeleton-image" />
        </div>
        <div className="product-info">
          <div className="ratings">
            <span className="product-skeleton-shimmer product-card-skeleton-rating" />
          </div>
          <div className="product-description">
            <div className="product-skeleton-shimmer product-card-skeleton-name" />
            <div className="price mt-1">
              <span className="product-skeleton-shimmer product-card-skeleton-price" />
            </div>
          </div>
        </div>
        <div className="product-cart-btn">
          <span className="product-skeleton-shimmer product-card-skeleton-button" />
        </div>
      </div>
    </div>
  );
}

export function ProductCardSkeletonGrid({
  columnClass = "col-lg-4 col-sm-6",
}) {
  return (
    <>
      <span className="visually-hidden" role="status">
        Loading products…
      </span>
      {Array.from({ length: 8 }, (_, index) => (
        <ProductCardSkeleton columnClass={columnClass} key={index} />
      ))}
    </>
  );
}

export default ProductCardSkeleton;
