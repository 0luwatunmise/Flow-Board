
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function ProtectedRoute() {
  const token = useAuthStore((s) => s.token)
  const isInitializing = useAuthStore((s) => s.isInitializing)
  const location = useLocation()
  
  if (isInitializing) return <div>Loading…</div>

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <Outlet />
}