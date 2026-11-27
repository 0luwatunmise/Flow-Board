import { useEffect, useRef, useState } from "react";
import { DiagramSankey, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import api from "../lib/axios";
import "./NavBar.css";
import toast from "react-hot-toast";

export default function NavBar() {
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    function closeOnOutsideClick(event) {
      if (!accountRef.current?.contains(event.target)) setIsMenuOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [isMenuOpen]);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await api.post("/auth/logout");
    } catch {
      toast.error("Could not contact the server. You have been logged out on this device.");
    } finally {
      clearAuth();
      navigate("/login", { replace: true });
    }
  }

  const displayName = user?.name || user?.email || "Account";
  const initials = displayName
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  return (
    <header className="app-navbar">
      <Link className="app-navbar-brand" to="/">
        <span className="app-navbar-mark">
          <DiagramSankey size={17} strokeWidth={2} />
        </span>
        <span>FlowBoard</span>
      </Link>

      <div
        className="app-navbar-account"
        ref={accountRef}
        onMouseEnter={() => setIsMenuOpen(true)}
        onFocus={() => setIsMenuOpen(true)}
      >
        <button
          className="app-navbar-avatar"
          type="button"
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {initials || "A"}
        </button>

        <div className={`app-navbar-menu${isMenuOpen ? " is-open" : ""}`}>
          <span className="app-navbar-name">{displayName}</span>
          <button
            className="app-navbar-logout"
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            <LogOut size={15} />
            <span>{isLoggingOut ? "Logging out…" : "Logout"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
