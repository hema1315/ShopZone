import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";

interface CartProductInfo {
  _id: string;
  title: string;
  imageCover: string;
  price: number;
}

export interface CartItem {
  _id: string;
  id: string;
  count: number;
  price: number;
  product: CartProductInfo | string;
}

interface CartApiResponse {
  status: string;
  message?: string;
  numOfCartItems: number;
  cartId: string;
  data: {
    _id: string;
    cartOwner: string;
    products: CartItem[];
    totalCartPrice: number;
  };
}

interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
}

interface CartContextType {
  cartItems: CartItem[];
  cartCount: number;
  cartTotal: number;
  cartId: string | null;
  loading: boolean;
  isInCart: (productId: string) => boolean;
  addToCart: (
    productId: string,
  ) => Promise<{ success: boolean; message: string }>;
  updateCount: (itemId: string, count: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  checkoutCash: (
    shippingAddress: ShippingAddress,
  ) => Promise<{ success: boolean; message: string }>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const BASE_URL = "https://ecommerce.routemisr.com/api/v1/cart";
const ORDERS_URL = "https://ecommerce.routemisr.com/api/v1/orders";

export function CartProvider({ children }: { children: ReactNode }) {
  const { token, isAuthenticated } = useAuth();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartTotal, setCartTotal] = useState<number>(0);
  const [cartId, setCartId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const refreshCart = useCallback(async () => {
    if (!token) {
      setCartItems([]);
      setCartTotal(0);
      setCartId(null);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(BASE_URL, {
        headers: { token },
      });
      if (!res.ok) {
        setCartItems([]);
        setCartTotal(0);
        setCartId(null);
        return;
      }
      const data: CartApiResponse = await res.json();
      setCartItems(data.data.products);
      setCartTotal(data.data.totalCartPrice);
      setCartId(data.data._id);
    } catch (err) {
      console.error("Error fetching cart:", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshCart();
    } else {
      setCartItems([]);
      setCartTotal(0);
      setCartId(null);
    }
  }, [isAuthenticated, refreshCart]);

  function isInCart(productId: string) {
    return cartItems.some((item) => {
      const id =
        typeof item.product === "string" ? item.product : item.product._id;
      return id === productId;
    });
  }

  async function addToCart(productId: string) {
    if (!token) {
      return { success: false, message: "Please login first." };
    }
    try {
      const res = await fetch(BASE_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token,
        },
        body: JSON.stringify({ productId }),
      });
      const data: CartApiResponse = await res.json();

      if (!res.ok) {
        return {
          success: false,
          message: data.message || "Failed to add product.",
        };
      }

      await refreshCart();

      return { success: true, message: data.message || "Added to cart." };
    } catch (err) {
      console.error("Error adding to cart:", err);
      return { success: false, message: "Something went wrong." };
    }
  }

  async function updateCount(itemId: string, count: number) {
   
    if (!token) return;
    if (count < 1) {
      await removeItem(itemId);
      return;
    }
    try {
      const res = await fetch(`${BASE_URL}/${itemId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          token,
        },
        body: JSON.stringify({ count }),
      });
      if (res.ok) {
        await refreshCart();
      } else {
        console.error("Failed to update cart item");
      }
    } catch (err) {
      console.error("Error updating cart item:", err);
    }
  }

  async function removeItem(itemId: string) {
    if (!token) return;
    try {
      const res = await fetch(`${BASE_URL}/${itemId}`, {
        method: "DELETE",
        headers: { token },
      });
      if (res.ok) {
        await refreshCart();
      } else {
        console.error("Failed to remove cart item");
      }
    } catch (err) {
      console.error("Error removing cart item:", err);
    }
  }

  async function clearCart() {
    if (!token) return;
    try {
      const res = await fetch(BASE_URL, {
        method: "DELETE",
        headers: { token },
      });
      if (res.ok) {
        setCartItems([]);
        setCartTotal(0);
        setCartId(null);
      }
    } catch (err) {
      console.error("Error clearing cart:", err);
    }
  }

  async function checkoutCash(shippingAddress: ShippingAddress) {
    if (!token || !cartId) {
      return { success: false, message: "Cart not ready." };
    }
    try {
      const res = await fetch(`${ORDERS_URL}/${cartId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          token,
        },
        body: JSON.stringify({ shippingAddress }),
      });
      const data = await res.json();

      if (!res.ok) {
        return {
          success: false,
          message: data.message || "Checkout failed. Please try again.",
        };
      }

      setCartItems([]);
      setCartTotal(0);
      return { success: true, message: "Order placed successfully!" };
    } catch (err) {
      console.error("Error during checkout:", err);
      return { success: false, message: "Something went wrong." };
    }
  }

  const cartCount = cartItems.reduce((sum, item) => sum + item.count, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        cartTotal,
        cartId,
        loading,
        isInCart,
        addToCart,
        updateCount,
        removeItem,
        clearCart,
        refreshCart,
        checkoutCash,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
