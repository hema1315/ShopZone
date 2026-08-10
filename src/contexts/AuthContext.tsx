import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { jwtDecode } from "jwt-decode";

interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

interface DecodedToken {
  id: string;
  name?: string;
  email?: string;
  role?: string;
  iat: number;
  exp: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  updateUser: (updatedUser: Omit<User, "_id">) => void;
  login: (token: string, user: Omit<User, "_id">) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("userToken");
    const storedUser = localStorage.getItem("userData");
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  function login(newToken: string, newUser: Omit<User, "_id">) {
    const decoded = jwtDecode<DecodedToken>(newToken);
    const fullUser: User = { ...newUser, _id: decoded.id };

    localStorage.setItem("userToken", newToken);
    localStorage.setItem("userData", JSON.stringify(fullUser));
    setToken(newToken);
    setUser(fullUser);
  }

  function logout() {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userData");
    setToken(null);
    setUser(null);
  }

  function updateUser(updatedUser: Omit<User, "_id">) {
    setUser((prev) => {
      if (!prev) return prev;
      const fullUser: User = { ...prev, ...updatedUser };
      localStorage.setItem("userData", JSON.stringify(fullUser));
      return fullUser;
    });
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
