import { useEffect, useState } from "react";
import { Link } from "react-router";
import { MailIcon } from "lucide-react";
import { FaFacebook, FaInstagram, FaXTwitter } from "react-icons/fa6";
import "./footer.css";

interface Category {
  _id: string;
  name: string;
  slug: string;
}

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function getCategories() {
      try {
        const res = await fetch(
          "https://ecommerce.routemisr.com/api/v1/categories",
        );
        const data = await res.json();
        setCategories(data.data.slice(0, 4));
      } catch (err) {
        console.error("Error fetching categories:", err);
      } finally {
        setLoading(false);
      }
    }
    getCategories();
  }, []);

  return (
    <footer className="footer">
      <div className="container footer-top">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span className="shop">shop</span>
            <span className="zone">zone</span>
          </Link>
          <p className="footer-tagline">Essential goods for everyday life.</p>
          <div className="footer-socials">
            <a
              href="https://www.facebook.com/ibrahim.mahmoud.226325/?locale=ar_AR"
              aria-label="Facebook"
            >
              <FaFacebook size={17} />
            </a>
            <a
              href="https://www.instagram.com/ibrahim_mahmoud_17/"
              aria-label="Instagram"
            >
              <FaInstagram size={17} />
            </a>
            <a href="https://x.com/hemamah65173094" aria-label="Twitter">
              <FaXTwitter size={17} />
            </a>
          </div>
        </div>

        <div className="footer-col">
          <span className="footer-col-title">Shop</span>
          <Link to="/products">All Products</Link>
          {loading ? (
            <span className="footer-loading-dots" />
          ) : (
            categories.map((cat) => (
              <Link key={cat._id} to={`/category/${cat._id}`}>
                {cat.name}
              </Link>
            ))
          )}
        </div>

        <div className="footer-col">
          <span className="footer-col-title">Account</span>
          <Link to="/cart">Your Cart</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>

        <div className="footer-col footer-newsletter">
          <span className="footer-col-title">Stay Updated</span>
          <p className="footer-newsletter-text">
            Get the latest drops and offers.
          </p>
          <form
            className="footer-newsletter-form"
            onSubmit={(e) => e.preventDefault()}
          >
            <MailIcon size={15} />
            <input type="email" placeholder="you@example.com" required />
            <button type="submit">Join</button>
          </form>
        </div>
      </div>

      <div className="container footer-bottom">
        <span className="footer-copy">
          © {currentYear} shopzone. All rights reserved.
        </span>
        <div className="footer-legal">
          <a href="#">Privacy Policy</a>
          <span className="footer-legal-divider" />
          <a href="#">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
}
