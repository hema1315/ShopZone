import { Route, Routes } from "react-router";
import Navbar from "./components/navbar/Navbar";
import { WishlistProvider } from "./contexts/WishlistContext";

import Home from "./pages/Home/Home";
import AllProducts from "./pages/AllProducts/AllProducts";
import CategoryProducts from "./pages/categoryProducts/Category";
import ProductDetails from "./pages/ProductDet/ProductDetails";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import Cart from "./pages/Cart/Cart";
import Footer from "./components/footer/Footer";
import Wishlist from "./pages/wishlist/Wishlist";
import SearchResults from "./pages/SearchResults";
import Orders from "./pages/orders/Orders";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyResetCode from "./pages/VerifyResetCode";
import ResetPassword from "./pages/ResetPassword";
import ChangePassword from "./pages/ChangePassword";
import UpdateProfile from "./pages/UpdateProfile";
import GuestOnlyRoute from "./components/GuestOnlyRoute";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <Navbar />

            <Routes>
              {/* صفحات عامة */}
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<AllProducts />} />
              <Route
                path="/category/:categoryId"
                element={<CategoryProducts />}
              />
              <Route path="/cart" element={<Cart />} />
              <Route path="/product/:productId" element={<ProductDetails />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/search" element={<SearchResults />} />
              <Route path="/orders" element={<Orders />} />

              {/* صفحات الزوار بس */}
              <Route element={<GuestOnlyRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route
                  path="/verify-reset-code"
                  element={<VerifyResetCode />}
                />
                <Route path="/reset-password" element={<ResetPassword />} />
              </Route>

              {/* صفحات المسجلين بس */}
              <Route element={<ProtectedRoute />}>
                <Route path="/update-profile" element={<UpdateProfile />} />
                <Route path="/change-password" element={<ChangePassword />} />
              </Route>
            </Routes>

            <Footer />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </>
  );
}

export default App;
