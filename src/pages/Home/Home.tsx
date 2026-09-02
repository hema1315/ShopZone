import { useEffect, useState } from "react";
import "./home.css";
import Product, { type ProductType } from "../../components/Product";

export default function Home() {
  const [products, setProducts] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const currentYear = new Date().getFullYear();

  const url = "https://ecommerce.routemisr.com/api/v1/products";

  useEffect(() => {
    async function getProducts() {
      try {
        const res = await fetch(url);
        const data = await res.json();
        setProducts(data.data.slice(5, 21));
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    }
    getProducts();
  }, []);

  return (
    <main className="container">
      <section className="hero">
        <div className="hero-content">
          <div>
            <span className="hero-subtitle">Collection {currentYear}</span>
            <h1 className="hero-title">
              Essential Goods <br />
              For Everyday Life.
            </h1>
          </div>
        </div>
      </section>

      <section>
        <div className="section-header">
          <h2 className="section-title">Featured Products</h2>
          <span className="product-count">
            [{loading ? "..." : products.length} ITEMS]
          </span>
        </div>

        <div className="products-grid">
          {loading
            ? Array.from({ length: 12 }).map((_, index) => (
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
      </section>
    </main>
  );
}
