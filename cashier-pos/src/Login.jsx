
import { useState } from "react";
import "./Login.css";
import logo from "./assets/logo.png";
import { login } from "./api.js";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const session = await login(email.trim(), password);
      onLogin(session);

    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-brand">
          <img src={logo} alt="GoGo Restaurant Logo" />
        </div>

        <h2>Cashier Login</h2>
        <p className="login-subtitle">
          Sign in to access the Cashier Dashboard.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>
          <input
            type="text"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && (
            <p className="login-error">{error}</p>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? "LOGGING IN..." : "LOGIN"}
          </button>

        </form>

        <p className="login-footer">
          GoGo Restaurant POS © 2026
        </p>

      </div>
    </div>
  );
}

export default Login;
