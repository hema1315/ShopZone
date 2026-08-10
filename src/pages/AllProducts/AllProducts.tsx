import { useEffect, useState } from "react";
import Product, { type ProductType } from "../../components/Product";
import "./allProducts.css";

interface ApiResponse {
  data: ProductType[];
  metadata: {
    currentPage: number;
    numberOfPages: number;
    limit: number;
  };
}

export default function AllProducts() {
  const [products, setProducts] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  useEffect(() => {
    async function getProducts() {
      setLoading(true);
      try {
        const res = await fetch(
          `https://ecommerce.routemisr.com/api/v1/products?page=${page}&limit=15`,
        );
        const data: ApiResponse = await res.json();
        setProducts(data.data);
        setTotalPages(data.metadata.numberOfPages);
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    }
    getProducts();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  return (
    <main className="container">
      <section className="all-products-header">
        <h1 className="section-title-two">All Products</h1>
        <span className="product-count">
          [PAGE {page} / {totalPages}]
        </span>
      </section>

      <div className="products-grid">
        {loading
          ? Array.from({ length: 15 }).map((_, index) => (
              <div key={index} className="product-card skeleton-card">
                <div className="skeleton skeleton-image" />
                <div className="product-meta">
                  <div className="skeleton skeleton-text skeleton-category" />
                  <div className="skeleton skeleton-text skeleton-rating" />
                </div>
                <div className="skeleton skeleton-text skeleton-title" />
                <div className="skeleton skeleton-text skeleton-title-short" />
                <div className="product-footer" style={{ marginTop: "1rem" }}>
                  <div className="skeleton skeleton-text skeleton-price" />
                  <div className="skeleton skeleton-btn" />
                </div>
              </div>
            ))
          : products.map((product) => (
              <Product key={product._id} product={product} />
            ))}
      </div>

      {!loading && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            Prev
          </button>

          <span className="pagination-current">
            {page} / {totalPages}
          </span>

          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </main>
  );
}
