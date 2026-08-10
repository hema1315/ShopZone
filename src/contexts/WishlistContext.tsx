import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";

export interface WishlistProduct {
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

interface WishlistMutationResponse {
  status: string;
  message?: string;
  data: string[];
}

interface WishlistGetResponse {
  status: string;
  count: number;
  data: WishlistProduct[];
}

interface WishlistContextType {
  wishlistItems: WishlistProduct[];
  wishlistCount: number;
  loading: boolean;
  isInWishlist: (productId: string) => boolean;
  addToWishlist: (
    productId: string,
  ) => Promise<{ success: boolean; message: string }>;
  removeFromWishlist: (
    productId: string,
  ) => Promise<{ success: boolean; message: string }>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined,
);

const BASE_URL = "https://ecommerce.routemisr.com/api/v1/wishlist";

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { token, isAuthenticated } = useAuth();

  const [wishlistItems, setWishlistItems] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const refreshWishlist = useCallback(async () => {
    if (!token) {
      setWishlistItems([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(BASE_URL, {
        headers: { token },
      });
      if (!res.ok) {
        setWishlistItems([]);
        return;
      }
      const data: WishlistGetResponse = await res.json();
      setWishlistItems(data.data);
    } catch (err) {
      console.error("Error fetching wishlist:", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshWishlist();
    } else {
      setWishlistItems([]);
    }
  }, [isAuthenticated, refreshWishlist]);

  function isInWishlist(productId: string) {
    return wishlistItems.some((item) => item._id === productId);
  }

  async function addToWishlist(productId: string) {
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
      const data: WishlistMutationResponse = await res.json();

      if (!res.ok) {
        return {
          success: false,
          message: data.message || "Failed to add to wishlist.",
        };
      }

      await refreshWishlist();
      return { success: true, message: data.message || "Added to wishlist." };
    } catch (err) {
      console.error("Error adding to wishlist:", err);
      return { success: false, message: "Something went wrong." };
    }
  }

  async function removeFromWishlist(productId: string) {
    if (!token) {
      return { success: false, message: "Please login first." };
    }
    try {
      const res = await fetch(`${BASE_URL}/${productId}`, {
        method: "DELETE",
        headers: { token },
      });
      const data: WishlistMutationResponse = await res.json();

      if (!res.ok) {
        return {
          success: false,
          message: data.message || "Failed to remove from wishlist.",
        };
      }

      await refreshWishlist();
      return {
        success: true,
        message: data.message || "Removed from wishlist.",
      };
    } catch (err) {
      console.error("Error removing from wishlist:", err);
      return { success: false, message: "Something went wrong." };
    }
  }

  const wishlistCount = wishlistItems.length;

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount,
        loading,
        isInWishlist,
        addToWishlist,
        removeFromWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
