import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { HeartIcon } from "lucide-react";
import { useCart } from "../contexts/CartContext";
import { useWishlist } from "../contexts/WishlistContext";
import { useAuth } from "../contexts/AuthContext";

export interface ProductType {
  _id: string;
  title: string;
  imageCover: string;
  price: number;
  priceAfterDiscount?: number;
  category: {
    name: string;
  };
  ratingsAverage: number;
}

interface ProductProps {
  product: ProductType;
}

function optimizeImage(url: string, width: number) {
  return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width}&q=80&output=webp`;
}

function Product({ product }: ProductProps) {
  const { isAuthenticated } = useAuth();
  const { addToCart, isInCart } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const inCart = isInCart(product._id);
  const inWishlist = isInWishlist(product._id);

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (inCart) {
      navigate("/cart");
      return;
    }

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    setAdding(true);
    await addToCart(product._id);
    setAdding(false);
  }

  async function handleWishlistClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    setWishlistLoading(true);
    if (inWishlist) {
      await removeFromWishlist(product._id);
    } else {
      await addToWishlist(product._id);
    }
    setWishlistLoading(false);
  }

  let btnLabel = "+ Add";
  if (adding) btnLabel = "...";
  else if (inCart) btnLabel = "In Cart";

  return (
    <Link to={`/product/${product._id}`} className="product-card">
      <div className="product-image-wrapper">
        <button
          className={`wishlist-btn ${inWishlist ? "active" : ""}`}
          onClick={handleWishlistClick}
          disabled={wishlistLoading}
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
        >
          <HeartIcon size={16} fill={inWishlist ? "currentColor" : "none"} />
        </button>

        <img
          src={optimizeImage(product.imageCover, 400)}
          alt={product.title}
          className="product-image"
          loading="lazy"
          decoding="async"
          width={400}
          height={400}
        />
      </div>

      <div className="product-meta">
        <span className="product-category">{product.category.name}</span>
        <span className="product-rating">★ {product.ratingsAverage}</span>
      </div>

      <h3 className="product-title" title={product.title}>
        {product.title}
      </h3>

      <div className="product-footer">
        <div className="price-wrapper">
          {product.priceAfterDiscount ? (
            <>
              <span className="product-price">
                {product.priceAfterDiscount} EGP
              </span>
              <span className="old-price">{product.price} EGP</span>
            </>
          ) : (
            <span className="product-price">{product.price} EGP</span>
          )}
        </div>
        <button
          className={`add-to-cart-btn ${inCart ? "in-cart" : ""}`}
          onClick={handleClick}
          disabled={adding}
        >
          <span className="btn-label-default">{btnLabel}</span>
          {inCart && <span className="btn-label-hover">To Cart</span>}
        </button>
      </div>
    </Link>
  );
}

export default Product;
