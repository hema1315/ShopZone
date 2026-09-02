import { Link } from "react-router";
import Product from "../../components/Product";
import { useWishlist } from "../../contexts/WishlistContext";
import { useAuth } from "../../contexts/AuthContext";
import "../AllProducts/allProducts.css";
import "../Cart/cart.css";

export default function Wishlist() {
  const { isAuthenticated } = useAuth();
  const { wishlistItems, loading } = useWishlist();

  if (!isAuthenticated) {
    return (
      <main className="container">
        <div className="cart-empty-state">
          <h1 className="section-title">Your Wishlist</h1>
          <p className="no-products-msg">
            Please <Link to="/login">log in</Link> to view your wishlist.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="all-products-header">
        <h1 className="section-title">Your Wishlist</h1>
        <span className="product-count">
          [{loading ? "..." : wishlistItems.length} ITEMS]
        </span>
      </div>

      <div className="products-grid">
        {loading ? (
          Array.from({ length: 4 }).map((_, index) => (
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
        ) : wishlistItems.length === 0 ? (
          <p className="no-products-msg">
            Your wishlist is empty.{" "}
            <Link
              to="/products"
              style={{ color: "#e8571f", fontWeight: "500" }}
            >
              Browse products
            </Link>
          </p>
        ) : (
          wishlistItems.map((product) => (
            <Product key={product._id} product={product} />
          ))
        )}
      </div>
    </main>
  );
}
