import { Navigate, Outlet } from "react-router";
import { useAuth } from "../contexts/AuthContext";

export default function GuestOnlyRoute() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
