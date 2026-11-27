import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import api from "../lib/axios";
import "./Auth.css";
import toast from "react-hot-toast";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (password.length < 8) {
      return toast.error("Password must be at least 8 characters.");
    }
    if (password !== confirmPassword) {
      return toast.error("Passwords do not match.");
    }

    setIsSubmitting(true);

    try {
      await api.post("/auth/register", {
        name,
        email,
        password,
        confirmPassword,
      });
      navigate("/login", {
        replace: true,
        state: { registered: true, email },
      });
    } catch (error) {
      toast.error(
        error.response?.data?.msg || "Registration failed. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page auth-page-register">
      <section className="auth-shell">
        <h1 className="auth-title" id="register-heading">
          Register
        </h1>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-fields">
            <div className="auth-field">
              <input
                autoComplete="name"
                id="register-name"
                maxLength={100}
                name="name"
                onChange={(event) => setName(event.target.value)}
                placeholder="Name"
                required
                type="text"
                value={name}
              />
            </div>

            <div className="auth-field">
              <input
                autoComplete="username"
                id="register-email"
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
                autoComplete="new-password"
                id="register-password"
                minLength={8}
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
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            <div className="auth-field auth-password-field">
              <input
                autoComplete="new-password"
                id="register-confirm-password"
                minLength={8}
                name="confirmPassword"
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm password"
                required
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
              />
              <button
                className="auth-password-toggle"
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                type="button"
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <button className="auth-submit" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Creating account…" : "Register"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </section>
    </main>
  );
};

export default Register;
