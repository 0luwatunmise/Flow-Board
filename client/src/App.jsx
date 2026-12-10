import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import ProtectedRoutes from "./components/ProtectedRoutes";
import PublicRoutes from "./components/PublicRoutes";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Board from "./pages/Board";
import Team from "./pages/Team";
import { useAuthStore } from "./store/authStore";

export default function App() {
  useEffect(() => {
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
