
import { useState } from "react";
import API from "../services/api";
import "../Register.css";
import "../Login.css";

function Register({ onRegistrationSuccess, onBackToLogin }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      await API.post("/api/auth/register", {
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      onRegistrationSuccess(email.trim().toLowerCase());
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-screen">

      {/* Animated 3D crystal background */}
      <div className="register-crystal-scene" aria-hidden="true">
        <div className="crystal-orbit crystal-orbit-one"></div>
        <div className="crystal-orbit crystal-orbit-two"></div>

        <div className="crystal-sphere">
          <div className="crystal-facet facet-one"></div>
          <div className="crystal-facet facet-two"></div>
          <div className="crystal-facet facet-three"></div>
          <div className="crystal-facet facet-four"></div>
          <div className="crystal-facet facet-five"></div>
          <div className="crystal-facet facet-six"></div>
        </div>

        <div className="crystal-particle particle-one"></div>
        <div className="crystal-particle particle-two"></div>
        <div className="crystal-particle particle-three"></div>
        <div className="crystal-particle particle-four"></div>
        <div className="crystal-particle particle-five"></div>
        <div className="crystal-particle particle-six"></div>
      </div>

      <div className="register-card">

        <button
          type="button"
          className="login-submit register-top-back"
          onClick={onBackToLogin}
        >
          <span>← Back to Login</span>
        </button>

        <div className="register-brand">
          <span className="register-brand-icon">✺</span>
          <span>DEBUGG</span>
        </div>

        <div className="register-heading">
          <span className="register-eyebrow">JOIN DEBUGG</span>
          <h1>Create Account</h1>
          <p>Start your skill verification journey today.</p>
        </div>

        {error && (
          <div className="register-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="register-form">
          <label htmlFor="register-name">Full Name</label>
          <input
            id="register-name"
            type="text"
            placeholder="Enter your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            minLength={2}
            maxLength={100}
            autoComplete="name"
            required
          />

          <label htmlFor="register-email">Email Address</label>
          <input
            id="register-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={150}
            autoComplete="email"
            required
          />

          <label htmlFor="register-password">Password</label>

          <div className="register-password-field">
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <label htmlFor="register-confirm-password">
            Confirm Password
          </label>

          <input
            id="register-confirm-password"
            type="password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
            required
          />

          <button
            type="submit"
            className="register-submit"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
            <span>→</span>
          </button>
        </form>

        <div className="register-security">
          ◆ Your account details are securely protected.
        </div>
      </div>
    </main>
  );
}

export default Register;
