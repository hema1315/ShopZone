import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import Product, { type ProductType } from "../components/Product";
import {
  getAllProductsCached,
  filterProductsByTitle,
} from "../utils/searchProducts";
import "../pages/AllProducts/allProducts.css";

const ITEMS_PER_PAGE = 15;

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const [allResults, setAllResults] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    async function search() {
      if (!query.trim()) {
        setAllResults([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const allProducts = await getAllProductsCached();
        setAllResults(filterProductsByTitle(allProducts, query));
      } catch (err) {
        console.error("Error searching products:", err);
      } finally {
        setLoading(false);
      }
    }
    search();
    setPage(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [query]);

  const totalPages = Math.ceil(allResults.length / ITEMS_PER_PAGE);
  const visibleResults = allResults.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  function goToPage(newPage: number) {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="container">
      <div className="all-products-header">
        <h1 className="section-title">Results for "{query}"</h1>
        <span className="product-count">
          [{loading ? "..." : allResults.length} ITEMS]
        </span>
      </div>

      <div className="products-grid">
        {loading ? (
          Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="product-card skeleton-card">
              <div className="skeleton skeleton-image" />
              <div className="product-meta">
                <div className="skeleton skeleton-text skeleton-category" />
                <div className="skeleton skeleton-text skeleton-rating" />
              </div>
              <div className="skeleton skeleton-text skeleton-title" />
              <div className="skeleton skeleton-text skeleton-title-short" />
            </div>
          ))
        ) : allResults.length === 0 ? (
          <p className="no-products-msg">
            No products found for "{query}". Try a different search term.
          </p>
        ) : (
          visibleResults.map((product) => (
            <Product key={product._id} product={product} />
          ))
        )}
      </div>

      {!loading && totalPages > 1 && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => goToPage(page - 1)}>
            Prev
          </button>

          <span className="pagination-current">
            {page} / {totalPages}
          </span>

          <button
            disabled={page === totalPages}
            onClick={() => goToPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </main>
  );
}
