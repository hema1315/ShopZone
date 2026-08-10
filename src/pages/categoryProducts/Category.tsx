import { useEffect, useState } from "react";
import { useParams } from "react-router";
import Product, { type ProductType } from "../../components/Product";
import "../AllProducts/allProducts.css";

interface ApiResponse {
  data: ProductType[];
  metadata: {
    currentPage: number;
    numberOfPages: number;
    limit: number;
  };
}

interface CategoryResponse {
  data: {
    name: string;
  };
}

export default function CategoryProducts() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const [products, setProducts] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [categoryName, setCategoryName] = useState<string>("");

  useEffect(() => {
    setPage(1);
  }, [categoryId]);

  useEffect(() => {
    async function getCategoryName() {
      try {
        const res = await fetch(
          `https://ecommerce.routemisr.com/api/v1/categories/${categoryId}`,
        );
        const data: CategoryResponse = await res.json();
        setCategoryName(data.data.name);
      } catch (err) {
        console.error("Error fetching category:", err);
      }
    }
    if (categoryId) getCategoryName();
  }, [categoryId]);

  useEffect(() => {
    async function getProducts() {
      setLoading(true);
      try {
        const res = await fetch(
          `https://ecommerce.routemisr.com/api/v1/products?category=${categoryId}&page=${page}&limit=12`,
        );
        const data: ApiResponse = await res.json();
        setProducts(data.data);
        setTotalPages(data.metadata.numberOfPages);
      } catch (err) {
        console.error("Error fetching category products:", err);
      } finally {
        setLoading(false);
      }
    }
    if (categoryId) getProducts();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [categoryId, page]);

  return (
    <main className="container">
      <section className="all-products-header">
        <h1 className="section-title-two">{categoryName || "..."}</h1>
        <span className="product-count">
          [PAGE {page} / {totalPages}]
        </span>
      </section>

      <div className="products-grid">
        {loading ? (
          Array.from({ length: 12 }).map((_, index) => (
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
        ) : products.length > 0 ? (
          products.map((product) => (
            <Product key={product._id} product={product} />
          ))
        ) : (
          <p className="no-products-msg">No products found in this category.</p>
        )}
      </div>

      {!loading && totalPages > 1 && (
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
