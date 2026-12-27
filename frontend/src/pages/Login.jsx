
import { useState } from "react";
import API from "../services/api";
import "../Login.css";

function Login({ onLogin, onRegister, initialEmail = "" }) {
  const [email, setEmail] = useState(
    () => initialEmail || localStorage.getItem("remembered_email") || ""
  );
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(
    () => Boolean(localStorage.getItem("remembered_email"))
  );

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await API.post("/api/auth/login", {
        email,
        password,
      });

      localStorage.setItem("access_token", response.data.access_token);

      if (rememberMe) {
        localStorage.setItem("remembered_email", email);
      } else {
        localStorage.removeItem("remembered_email");
      }

      setMessage("Login successful!");
      onLogin();
    } catch (error) {
      const detail = error.response?.data?.detail;

      setMessage(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : "Login failed. Check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-screen">
      <section className="login-visual">
        <div className="login-brand">
          <div className="brand-icon">
            <span>✺</span>
          </div>

          <div>
            <div className="brand-name">DEBUGG</div>
            <div className="brand-tagline">
              INTELLIGENCE · SKILLS · PROOF
            </div>
          </div>
        </div>

        <div className="login-hero">
          <div className="login-status">
            <span className="status-dot"></span>
            AI POWERED SKILL VERIFICATION
          </div>

          <h1>
            Prove your skills.
            <br />
            <span>Own your future.</span>
          </h1>

          <p className="hero-description">
            Go beyond certificates. Demonstrate your real-world
            abilities through practical coding challenges and
            AI-powered skill verification.
          </p>
        </div>

        <div className="robot-scene">
          <div className="robot-aura"></div>

          <div className="robot-hologram hologram-code">
            <div className="holo-line short"></div>
            <div className="holo-line"></div>
            <div className="holo-line medium"></div>
            <div className="holo-line long"></div>
            <div className="holo-line medium purple"></div>
            <div className="holo-line long"></div>
          </div>

          <div className="robot-hologram hologram-braces">
            {"{ }"}
          </div>

          <div className="robot-hologram hologram-code-icon">
            {"</>"}
          </div>

          <div className="robot-hologram hologram-stats">
            <span></span>
            <span></span>
            <span></span>
            <span></span>
          </div>

          <div className="robot-hologram hologram-ai">
            <strong>AI</strong>
            <small>ONLINE</small>
          </div>

          <div className="robot-orbit orbit-one"></div>
          <div className="robot-orbit orbit-two"></div>

          <div className="robot-platform">
            <div className="platform-ring ring-one"></div>
            <div className="platform-ring ring-two"></div>
            <div className="platform-ring ring-three"></div>
            <div className="platform-light"></div>
          </div>

          <div className="robot-image-container">
            <img
              src="/debugg-robot-transparent.png"
              alt="DEBUGG AI coding robot"
              className="robot-image"
            />
          </div>

          <div className="robot-particle particle-one"></div>
          <div className="robot-particle particle-two"></div>
          <div className="robot-particle particle-three"></div>
          <div className="robot-particle particle-four"></div>
          <div className="robot-particle particle-five"></div>
        </div>

        <div className="login-features">
          <div className="login-feature">
            <div className="feature-icon">&lt;/&gt;</div>
            <span>Real Coding<br />Challenges</span>
          </div>

          <div className="login-feature">
            <div className="feature-icon">⚙</div>
            <span>AI-Powered<br />Evaluation</span>
          </div>

          <div className="login-feature">
            <div className="feature-icon">▥</div>
            <span>Verified<br />Skill Profile</span>
          </div>
        </div>

        <div className="login-footer">
          <span>BUILD SKILLS. SHOW PROOF.</span>
          <span>DEBUGG © 2026</span>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-panel-content">
          <div className="login-form-heading">
            <div className="login-lock-icon">♙</div>
            <span className="login-eyebrow">SECURE ACCESS</span>
            <h2>Welcome back</h2>
            <p>Sign in to continue your skill verification journey.</p>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            <label htmlFor="login-email">Email address</label>

            <div className="input-wrapper">
              <span className="input-icon">✉</span>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <label htmlFor="login-password">Password</label>

            <div className="input-wrapper password-field">
              <span className="input-icon">♙</span>
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <div className="login-options">
              <label className="remember-option">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span className="custom-checkbox"></span>
                Remember me
              </label>
            </div>

            {message && (
              <div
                className={`login-message ${
                  message === "Login successful!" ? "success" : "error"
                }`}
                role="status"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              <span>
                {loading ? "Authenticating..." : "Access Dashboard"}
              </span>
              <span className="submit-arrow">→</span>
            </button>

            <div className="register-prompt">
              <span>New to DEBUGG?</span>

              <button
                type="button"
                className="login-submit register-submit"
                onClick={onRegister}
              >
                <span>Register</span>
                <span className="submit-arrow">→</span>
              </button>
            </div>
          </form>

          <div className="login-security-note">
            <span>◆</span>
            Your session is protected with secure authentication.
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;
