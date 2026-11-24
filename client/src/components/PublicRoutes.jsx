import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function PublicOnlyRoute() {
  const token = useAuthStore((s) => s.token);
  const isInitializing = useAuthStore((s) => s.isInitializing);

  if (isInitializing) return <div>Loading…</div>;
  return token ? <Navigate to="/" replace /> : <Outlet />;
}
