import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { HeartIcon } from "lucide-react";
import Product, { type ProductType } from "../../components/Product";
import { useCart } from "../../contexts/CartContext";
import { useWishlist } from "../../contexts/WishlistContext";
import { useAuth } from "../../contexts/AuthContext";
import "./productDetails.css";

interface Review {
  _id: string;
  review: string;
  rating: number;
  user: {
    _id: string;
    name: string;
  };
  createdAt: string;
}

interface ProductDetailsType {
  _id: string;
  title: string;
  description: string;
  imageCover: string;
  images: string[];
  price: number;
  priceAfterDiscount?: number;
  quantity: number;
  sold: number;
  ratingsAverage: number;
  ratingsQuantity: number;
  category: {
    _id: string;
    name: string;
  };
  brand: {
    name: string;
    image: string;
  };
  reviews: Review[];
}

interface ApiResponse {
  data: ProductDetailsType;
}

interface ReviewsApiResponse {
  data: Review[];
}

interface RelatedApiResponse {
  data: ProductType[];
}

function optimizeImage(url: string, width: number) {
  if (!url) return "";
  return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width}&q=65&output=webp`;
}

export default function ProductDetails() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { addToCart, isInCart } = useCart();
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist();

  const [product, setProduct] = useState<ProductDetailsType | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [mainImage, setMainImage] = useState<string>("");
  const [relatedProducts, setRelatedProducts] = useState<ProductType[]>([]);
  const [relatedLoading, setRelatedLoading] = useState<boolean>(true);
  const [reviewsToShow, setReviewsToShow] = useState<number>(4);
  const [adding, setAdding] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(4);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);

  useEffect(() => {
    async function getProductAndReviews() {
      setLoading(true);
      setReviewsToShow(4);
      setAdding(false);
      try {

        const resProduct = await fetch(
          `https://ecommerce.routemisr.com/api/v1/products/${productId}`,
          { cache: "no-store" },
        );
        const productData: ApiResponse = await resProduct.json();

        let productReviews: Review[] = productData.data.reviews || [];
        try {
          const resReviews = await fetch(
            `https://ecommerce.routemisr.com/api/v1/products/${productId}/reviews`,
            { cache: "no-store" },
          );
          if (resReviews.ok) {
            const reviewsData: ReviewsApiResponse = await resReviews.json();
            productReviews = reviewsData.data;
          }
        } catch (revErr) {
          console.error("Error fetching product reviews:", revErr);
        }

        setProduct({
          ...productData.data,
          reviews: productReviews,
        });

        const initialImage =
          productData.data.images?.[0] || productData.data.imageCover;
        setMainImage(initialImage);
      } catch (err) {
        console.error("Error fetching product details:", err);
      } finally {
        setLoading(false);
      }
    }

    if (productId) getProductAndReviews();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [productId]);

  useEffect(() => {
    async function getRelated() {
      if (!product?.category?._id) return;
      setRelatedLoading(true);
      try {
        const res = await fetch(
          `https://ecommerce.routemisr.com/api/v1/products?category=${product.category._id}&limit=8`,
        );
        const data: RelatedApiResponse = await res.json();
        const filtered = data.data.filter((p) => p._id !== product._id);
        setRelatedProducts(filtered.slice(0, 4));
      } catch (err) {
        console.error("Error fetching related products:", err);
      } finally {
        setRelatedLoading(false);
      }
    }
    getRelated();
  }, [product?.category?._id, product?._id]);

  async function handleAddToCart() {
    if (!product) return;

    if (isInCart(product._id)) {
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

  async function handleWishlistToggle() {
    if (!product) return;

    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    setWishlistLoading(true);
    if (isInWishlist(product._id)) {
      await removeFromWishlist(product._id);
    } else {
      await addToWishlist(product._id);
    }
    setWishlistLoading(false);
  }

  async function handleAddReview() {
    const token = localStorage.getItem("userToken");
    if (!token) return;

    setSubmittingReview(true);
    try {
      const res = await fetch(
        `https://ecommerce.routemisr.com/api/v1/products/${productId}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            token,
          },
          body: JSON.stringify({
            review: reviewText,
            rating: reviewRating,
          }),
        },
      );

      const data = await res.json();

      if (res.ok) {
        const currentUserId = user?._id || user?.id || "";
        const currentUserName = user?.name || "You";

        const newReview: Review = {
          ...data.data,
          user: { _id: currentUserId, name: currentUserName },
          createdAt: data.data.createdAt || new Date().toISOString(),
        };

        setProduct((prev) =>
          prev
            ? {
                ...prev,
                // نقوم بإضافة المراجعة في النظير المحلي
                reviews: [newReview, ...prev.reviews],
              }
            : prev,
        );
        setReviewText("");
        setReviewRating(5);
      }
    } catch (err) {
      console.error("Error adding review:", err);
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleDeleteReview(reviewId: string) {
    const token = localStorage.getItem("userToken");
    if (!token) return;

    setDeletingReviewId(reviewId);
    try {
      const res = await fetch(
        `https://ecommerce.routemisr.com/api/v1/reviews/${reviewId}`,
        {
          method: "DELETE",
          headers: {
            token,
          },
        },
      );

      if (res.ok) {
        setProduct((prev) =>
          prev
            ? {
                ...prev,
                reviews: prev.reviews.filter((r) => r._id !== reviewId),
              }
            : prev,
        );
      }
    } catch (err) {
      console.error("Error deleting review:", err);
    } finally {
      setDeletingReviewId(null);
    }
  }

  if (loading) {
    return (
      <main className="container">
        <div className="product-details-skeleton">
          <div className="skeleton skeleton-main-image" />
          <div className="skeleton-info">
            <div className="skeleton skeleton-text skeleton-title-lg" />
            <div className="skeleton skeleton-text skeleton-price-lg" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="container">
        <p className="no-products-msg">Product not found.</p>
      </main>
    );
  }

  const allImages =
    product.images && product.images.length > 0
      ? Array.from(new Set(product.images))
      : [product.imageCover];

  const specs = (product.description || "")
    .split("\n")
    .map((line) => line.split("\t"))
    .filter((parts) => parts.length === 2);

  const isSpecFormat = specs.length > 0;

  const sortedReviews = product.reviews
    ? [...product.reviews].sort((a, b) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      })
    : [];

  const visibleReviews = sortedReviews.slice(0, reviewsToShow);

  const productInCart = isInCart(product._id);
  const productInWishlist = isInWishlist(product._id);

  const currentUserId = user?._id || user?.id;

  const userHasReviewed = Boolean(
    currentUserId &&
    product.reviews?.some((r) => {
      const reviewUserId = typeof r.user === "object" ? r.user?._id : r.user;
      return reviewUserId === currentUserId;
    }),
  );

  let addBtnLabel = "+ Add to Cart";
  if (product.quantity === 0) addBtnLabel = "Out of Stock";
  else if (adding) addBtnLabel = "Adding...";
  else if (productInCart) addBtnLabel = "✓ Added to Cart";

  return (
    <main className="container">
      <div className="product-details">
        <div className="gallery">
          <div className="main-image-wrapper">
            <img
              src={optimizeImage(mainImage, 600)}
              srcSet={`${optimizeImage(mainImage, 400)} 400w, ${optimizeImage(mainImage, 600)} 600w, ${optimizeImage(mainImage, 800)} 800w`}
              sizes="(max-width: 768px) 100vw, 500px"
              alt={product.title}
              className="main-image"
              decoding="async"
              width={600}
              height={600}
            />
          </div>

          <div className="thumbnails">
            {allImages.map((img, index) => (
              <button
                key={index}
                className={`thumbnail-btn ${img === mainImage ? "active" : ""}`}
                onClick={() => setMainImage(img)}
              >
                <img
                  src={optimizeImage(img, 120)}
                  alt={`${product.title} ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  width={100}
                  height={100}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="details-info">
          <div className="details-title-row">
            <div>
              <span className="details-category">{product.category?.name}</span>
              <h1 className="details-title">{product.title}</h1>
            </div>

            <button
              className={`wishlist-btn-lg ${productInWishlist ? "active" : ""}`}
              onClick={handleWishlistToggle}
              disabled={wishlistLoading}
              aria-label={
                productInWishlist ? "Remove from wishlist" : "Add to wishlist"
              }
            >
              <HeartIcon
                size={22}
                fill={productInWishlist ? "currentColor" : "none"}
              />
            </button>
          </div>

          <div className="details-rating">
            <span className="stars">★ {product.ratingsAverage}</span>
            <span className="rating-count">
              ({product.ratingsQuantity} reviews) · {product.sold} sold
            </span>
          </div>

          <div className="details-price-wrapper">
            {product.priceAfterDiscount ? (
              <>
                <span className="details-price">
                  {product.priceAfterDiscount} EGP
                </span>
                <span className="details-old-price">{product.price} EGP</span>
              </>
            ) : (
              <span className="details-price">{product.price} EGP</span>
            )}
          </div>

          <span
            className={`stock-badge ${
              product.quantity > 0 ? "in-stock" : "out-of-stock"
            }`}
          >
            {product.quantity > 0
              ? `${product.quantity} in stock`
              : "Out of stock"}
          </span>

          {product.brand && (
            <div className="details-brand">
              <img
                src={optimizeImage(product.brand.image, 100)}
                alt={product.brand.name}
                loading="lazy"
              />
              <span>{product.brand.name}</span>
            </div>
          )}

          {isSpecFormat ? (
            <table className="specs-table">
              <tbody>
                {specs.map(([key, value], index) => (
                  <tr key={index}>
                    <td className="spec-key">{key}</td>
                    <td className="spec-value">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="details-description">{product.description}</p>
          )}

          <button
            className={`add-to-cart-btn details-add-btn ${
              productInCart ? "in-cart" : ""
            }`}
            disabled={product.quantity === 0 || adding}
            onClick={handleAddToCart}
          >
            <span className="btn-label-default">{addBtnLabel}</span>
            {productInCart && (
              <span className="btn-label-hover">Go to Cart</span>
            )}
          </button>
        </div>
      </div>

      <section className="reviews-section">
        <h2 className="section-title">
          Reviews [{product.reviews?.length || 0}]
        </h2>

        {isAuthenticated && !userHasReviewed && (
          <div className="review-form">
            <div className="review-form-rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`star-btn ${star <= reviewRating ? "active" : ""}`}
                  onClick={() => setReviewRating(star)}
                  aria-label={`Rate ${star} stars`}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              className="review-textarea"
              placeholder="Add Review..."
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
            />
            <button
              className="add-to-cart-btn review-submit-btn"
              onClick={handleAddReview}
              disabled={submittingReview || !reviewText.trim()}
            >
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        )}

        {!product.reviews || product.reviews.length === 0 ? (
          <p className="no-products-msg">No reviews yet.</p>
        ) : (
          <>
            <div className="reviews-list">
              {visibleReviews.map((review) => {
                const reviewUserId =
                  typeof review.user === "object"
                    ? review.user?._id
                    : review.user;
                const isMyReview = Boolean(
                  currentUserId && reviewUserId === currentUserId,
                );

                return (
                  <div key={review._id} className="review-card">
                    <div className="review-header">
                      <span className="review-user">
                        {review.user?.name || "Anonymous"}
                      </span>
                      <span className="review-stars">★ {review.rating}</span>
                    </div>
                    <p className="review-text">{review.review}</p>
                    <div className="review-footer">
                      <span className="review-date">
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString()
                          : ""}
                      </span>
                      {isMyReview && (
                        <button
                          className="delete-review-btn"
                          onClick={() => handleDeleteReview(review._id)}
                          disabled={deletingReviewId === review._id}
                        >
                          {deletingReviewId === review._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {reviewsToShow < sortedReviews.length && (
              <button
                className="show-more-btn"
                onClick={() => setReviewsToShow((prev) => prev + 4)}
              >
                Show More Reviews
              </button>
            )}
          </>
        )}
      </section>

      <section className="related-section">
        <h2 className="section-title">You Might Also Like</h2>

        <div className="products-grid">
          {relatedLoading
            ? Array.from({ length: 4 }).map((_, index) => (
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
            : relatedProducts.map((p) => <Product key={p._id} product={p} />)}
        </div>
      </section>
    </main>
  );
}
