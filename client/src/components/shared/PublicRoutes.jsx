import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import RouteLoading from "./RouteLoading";

export default function PublicOnlyRoute() {
  const token = useAuthStore((state) => state.token);
  const isInitializing = useAuthStore((state) => state.isInitializing);

  if (isInitializing) return <RouteLoading />;
  return token ? <Navigate to="/" replace /> : <Outlet />;
}
