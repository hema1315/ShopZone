import {
  HeartIcon,
  SearchIcon,
  LogOutIcon,
  PackageIcon,
  MenuIcon,
  XIcon,
  KeyRoundIcon,
  UserIcon,
} from "lucide-react";
import "./navbar.css";
import { Link, useNavigate, useLocation } from "react-router";
import { useEffect, useState, useRef } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { useWishlist } from "../../contexts/WishlistContext";
import {
  getAllProductsCached,
  filterProductsByTitle,
} from "../../utils/searchProducts";
import type { ProductType } from "../Product";

interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  createdAt: string;
  updatedAt: string;
}

function optimizeImage(url: string, width: number) {
  if (!url) return "";
  return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width}&q=70&output=webp`;
}

export default function Navbar() {
  const [category, setCategory] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<ProductType[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchMobileRef = useRef<HTMLDivElement>(null);

  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount, cartTotal } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const url = "https://ecommerce.routemisr.com/api/v1/categories";

  useEffect(() => {
    async function cate() {
      try {
        const res = await fetch(url);
        const data = await res.json();
        setCategory(data.data);
      } catch (err) {
        console.error("Error fetching categories:", err);
      } finally {
        setLoading(false);
      }
    }
    cate();
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      const clickedDesktopSearch =
        searchRef.current && searchRef.current.contains(e.target as Node);
      const clickedMobileSearch =
        searchMobileRef.current &&
        searchMobileRef.current.contains(e.target as Node);

      if (!clickedDesktopSearch && !clickedMobileSearch) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const allProducts = await getAllProductsCached();
        const matches = filterProductsByTitle(allProducts, query).slice(0, 5);
        setSuggestions(matches);
        setShowSuggestions(true);
      } catch (err) {
        console.error("Error filtering search suggestions:", err);
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    setQuery("");
    setSuggestions([]);
    setShowSuggestions(false);
    setMobileNavOpen(false);
  }, [location.pathname]);

  function handleSearchSubmit() {
    if (!query.trim()) return;
    setShowSuggestions(false);
    setMobileNavOpen(false);
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  }

  function handleSuggestionClick(productId: string) {
    setShowSuggestions(false);
    setQuery("");
    navigate(`/product/${productId}`);
  }

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate("/");
  }

  function renderSuggestions() {
    if (!showSuggestions) return null;

    return (
      <div className="search-suggestions">
        {searchLoading ? (
          <span className="search-suggestions-empty">Searching...</span>
        ) : suggestions.length === 0 ? (
          <span className="search-suggestions-empty">No products found.</span>
        ) : (
          <>
            {suggestions.map((s) => (
              <button
                key={s._id}
                className="search-suggestion-item"
                onClick={() => handleSuggestionClick(s._id)}
              >
                <img
                  src={optimizeImage(s.imageCover, 80)}
                  alt={s.title}
                  loading="lazy"
                />
                <span className="search-suggestion-title">{s.title}</span>
                <span className="search-suggestion-price">{s.price} EGP</span>
              </button>
            ))}
            <button className="search-see-all" onClick={handleSearchSubmit}>
              See all results for "{query}"
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <header className="navbar">
      <div className="navbar-top">
        <Link to={"/"} className="navbar-logo">
          <span className="shop">shop</span>
          <span className="zone">zone</span>
        </Link>

        <div className="navbar-search" ref={searchRef}>
          <SearchIcon
            size={15}
            onClick={handleSearchSubmit}
            style={{ cursor: "pointer" }}
          />
          <input
            type="text"
            placeholder="Search products"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query.trim() && setShowSuggestions(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearchSubmit();
            }}
          />

          {renderSuggestions()}
        </div>

        <div className="navbar-icons">
          <Link to="/wishlist" className="wishlist-icon-link navbar-icon-heart">
            <HeartIcon size={19} />
            {wishlistCount > 0 && (
              <span className="wishlist-badge">{wishlistCount}</span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="user-menu" ref={menuRef}>
              <button
                className="user-avatar-btn"
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                {user?.name?.charAt(0).toUpperCase() ?? "U"}
                <span className="user-status-dot" />
              </button>

              {menuOpen && (
                <div className="user-dropdown">
                  <span className="user-dropdown-name">{user?.name}</span>
                  <span className="user-dropdown-email">{user?.email}</span>
                  <Link
                    to="/orders"
                    className="user-dropdown-orders"
                    onClick={() => setMenuOpen(false)}
                  >
                    <PackageIcon size={14} />
                    My Orders
                  </Link>
                  <Link
                    to="/update-profile"
                    className="user-dropdown-orders"
                    onClick={() => setMenuOpen(false)}
                  >
                    <UserIcon size={14} />
                    Edit Profile
                  </Link>
                  <Link
                    to="/change-password"
                    className="user-dropdown-orders"
                    onClick={() => setMenuOpen(false)}
                  >
                    <KeyRoundIcon size={14} />
                    Change Password
                  </Link>
                  <button
                    className="user-dropdown-logout"
                    onClick={handleLogout}
                  >
                    <LogOutIcon size={14} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="login-btn">
              Login
            </Link>
          )}
        </div>

        <Link to="/cart" className="cart-tab">
          <span className="cart-tab-label">cart</span>
          <span className="cart-tab-count">
            {String(cartCount).padStart(2, "0")}
          </span>
          <span className="cart-tab-divider" />
          <span className="cart-tab-total">{cartTotal} EGP</span>
        </Link>

        <button
          className="navbar-toggle-btn"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          aria-label="Toggle menu"
          aria-expanded={mobileNavOpen}
        >
          {mobileNavOpen ? <XIcon size={20} /> : <MenuIcon size={20} />}
        </button>
      </div>

      <div className="navbar-search-mobile" ref={searchMobileRef}>
        <SearchIcon
          size={16}
          onClick={handleSearchSubmit}
          style={{ cursor: "pointer" }}
        />
        <input
          type="text"
          placeholder="Search products"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim() && setShowSuggestions(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearchSubmit();
          }}
        />
        {renderSuggestions()}
      </div>

      <nav className={`navbar-categories ${mobileNavOpen ? "is-open" : ""}`}>
        <Link to="/wishlist" className="navbar-wishlist-link">
          <HeartIcon size={14} />
          Wishlist
          {wishlistCount > 0 && (
            <span className="wishlist-badge-inline">{wishlistCount}</span>
          )}
        </Link>
        <Link to="/products" className="navbar-all-products">
          All Products
        </Link>
        {loading ? (
          <span className="loading-dots"></span>
        ) : (
          category.map((e) => (
            <Link key={e._id} to={`/category/${e._id}`}>
              {e.name}
            </Link>
          ))
        )}
      </nav>
    </header>
  );
}
