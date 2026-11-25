import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../lib/api";
import { useAuthStore } from "../store/authStore";
import "./Auth.css";

const Login = () => {
  const location = useLocation();
  const justRegistered = location.state?.registered;

  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const { data } = await api.post("/auth/login", { email, password });
      setAuth(data.user, data.accessToken);
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.msg ||
          "Unable to log in. Please check your details and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-shell">
        <h1 className="auth-title" id="login-heading">
          Login
        </h1>

        {justRegistered && (
          <p className="auth-success" role="status">
            Account created. Please log in.
          </p>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-fields">
            <div className="auth-field">
              <input
                aria-label="Email"
                autoComplete="username"
                id="login-email"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email"
                required
                type="email"
                value={email}
              />
            </div>

            <div className="auth-field auth-password-field">
              <input
                aria-label="Password"
                autoComplete="current-password"
                id="login-password"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password"
                required
                type={showPassword ? "text" : "password"}
                value={password}
              />
              <button
                className="auth-password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                type="button"
              >
                {showPassword ? (
                  <EyeOff aria-hidden="true" size={18} />
                ) : (
                  <Eye aria-hidden="true" size={18} />
                )}
              </button>
            </div>
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button className="auth-submit" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Logging in…" : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </section>
    </main>
  );
};

export default Login;
