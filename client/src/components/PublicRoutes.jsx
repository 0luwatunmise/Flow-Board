import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function PublicOnlyRoute() {
  const { token, isInitializing } = useAuthStore.getState();

  if (isInitializing) return <div>Loading…</div>;
  return token ? <Navigate to="/" replace /> : <Outlet />;
}
