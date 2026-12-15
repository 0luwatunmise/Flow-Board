import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import ProtectedRoutes from "./components/shared/ProtectedRoutes";
import PublicRoutes from "./components/shared/PublicRoutes";
import Register from "./pages/auth/Register";
import Login from "./pages/auth/Login";
import Dashboard from "./pages/dashboard/Dashboard";
import Board from "./pages/board/Board";
import Team from "./pages/team/Team";
import { useAuthStore } from "./store/authStore";

export default function App() {
  useEffect(() => {
    // Session restoration runs once on app startup. The refresh cookie is
    // the only credential available before the access token is restored.
    async function restoreSession() {
      try {
        const { data } = await axios.post("/api/auth/refresh");
        useAuthStore.getState().setAuth(data.user, data.accessToken);
      } catch {
        // no valid session, which is fine
      } finally {
        useAuthStore.getState().finishInit();
      }
    }
    restoreSession();
  }, []);

  return (
    // Public and protected route groups keep auth behavior separate.
    // A protected route can only render after the auth store is initialized.
    <Routes>
      <Route element={<PublicRoutes />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoutes />}>
        <Route path="/" element={<Dashboard />} />
        {<Route path="/teams/:teamId" element={<Team />} />}
        <Route path="/teams/:teamId/boards/:boardId" element={<Board />} />
        <Route path="/boards/:boardId" element={<Board />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
