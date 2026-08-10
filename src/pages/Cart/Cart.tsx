import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useCart, type CartItem } from "../../contexts/CartContext";
import { useAuth } from "../../contexts/AuthContext";
import "./cart.css";

function optimizeImage(url: string, width: number) {
  if (!url) return "";
  return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width}&q=70&output=webp`;
}

function getProductInfo(item: CartItem) {
  if (typeof item.product === "string") {
    return { _id: item.product, title: "Product", imageCover: "" };
  }
  return item.product;
}

function getProductId(item: CartItem): string {
  return typeof item.product === "string" ? item.product : item.product._id;
}

export default function Cart() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    cartItems,
    cartTotal,
    loading,
    updateCount,
    removeItem,
    clearCart,
    checkoutCash,
  } = useCart();

  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [details, setDetails] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [checkoutError, setCheckoutError] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  async function handleCheckout(e: FormEvent) {
    e.preventDefault();
    setCheckoutError("");
    setPlacingOrder(true);

    const result = await checkoutCash({ details, phone, city });

    if (result.success) {
      setOrderPlaced(true);
      setTimeout(() => navigate("/"), 2500);
    } else {
      setCheckoutError(result.message);
    }
    setPlacingOrder(false);
  }

  if (!isAuthenticated) {
    return (
      <main className="container">
        <div className="cart-empty-state">
          <h1 className="section-title">Your Cart</h1>
          <p className="no-products-msg">
            Please <Link to="/login">log in</Link> to view your cart.
          </p>
        </div>
      </main>
    );
  }

  if (orderPlaced) {
    return (
      <main className="container">
        <div className="cart-empty-state">
          <h1 className="section-title">Order Placed!</h1>
          <p className="no-products-msg">
            Thanks for your order. Redirecting you home...
          </p>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="container">
        <h1 className="section-title" style={{ marginTop: "3.2rem" }}>
          Your Cart
        </h1>
        <div className="cart-skeleton">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton cart-item-skeleton" />
          ))}
        </div>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="container">
        <div className="cart-empty-state">
          <h1 className="section-title">Your Cart</h1>
          <p className="no-products-msg">
            Your cart is empty. <Link to="/products">Browse products</Link>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <div className="cart-header">
        <h1 className="section-title">Your Cart</h1>
        <button className="clear-cart-btn" onClick={() => clearCart()}>
          Clear Cart
        </button>
      </div>

      <div className="cart-list">
        {cartItems.map((item) => {
          const info = getProductInfo(item);
          const productId = getProductId(item);
          return (
            <Link
              to={`/product/${productId}`}
              key={item._id}
              className="cart-item"
            >
              <div className="cart-item-image-wrapper">
                {info.imageCover && (
                  <img
                    src={optimizeImage(info.imageCover, 200)}
                    alt={info.title}
                    loading="lazy"
                  />
                )}
              </div>

              <div className="cart-item-info">
                <h3 className="cart-item-title">{info.title}</h3>
                <span className="cart-item-price">{item.price} EGP</span>
              </div>

              <div className="cart-item-qty">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    updateCount(productId, item.count - 1);
                  }}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span
                  className="span"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                >
                  {item.count}
                </span>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    updateCount(productId, item.count + 1);
                  }}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <span className="cart-item-subtotal">
                {item.price * item.count} EGP
              </span>

              <button
                className="cart-item-remove"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  removeItem(productId);
                }}
                aria-label="Remove item"
              >
                ✕
              </button>
            </Link>
          );
        })}
      </div>

      <div className="cart-summary">
        <span className="cart-summary-label">Total</span>
        <span className="cart-summary-total">{cartTotal} EGP</span>
      </div>

      {!showCheckoutForm ? (
        <button
          className="add-to-cart-btn checkout-btn"
          onClick={() => setShowCheckoutForm(true)}
        >
          Proceed to Checkout
        </button>
      ) : (
        <form className="checkout-form" onSubmit={handleCheckout}>
          <h2 className="checkout-form-title">Shipping Details</h2>

          <div className="form-group">
            <label htmlFor="city">City</label>
            <input
              id="city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              required
              placeholder="Cairo"
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder="01xxxxxxxxx"
            />
          </div>

          <div className="form-group">
            <label htmlFor="details">Address Details</label>
            <input
              id="details"
              type="text"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              required
              placeholder="Street, building, apartment..."
            />
          </div>

          {checkoutError && <p className="auth-error">{checkoutError}</p>}

          <button
            type="submit"
            className="add-to-cart-btn checkout-btn"
            disabled={placingOrder}
          >
            {placingOrder
              ? "Placing order..."
              : `Place Order (Cash) · ${cartTotal} EGP`}
          </button>
        </form>
      )}
    </main>
  );
}
