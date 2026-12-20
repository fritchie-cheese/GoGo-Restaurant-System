
import { useState } from "react";
import "./KitchenLogin.css";

export default function KitchenLogin({
  onLogin,
  loading = false,
  error = "",
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      return;
    }

    onLogin?.({
      email: email.trim(),
      password,
    });
  };

  return (
    <div className="kitchen-login">
      <form
        className="kitchen-login-card"
        onSubmit={handleSubmit}
      >
        <img
          src="/logo.png"
          alt="GoGo Logo"
          className="login-logo"
        />

        <h1>Kitchen Staff Login</h1>
        <p>Sign in to access the Kitchen View.</p>

        <label htmlFor="email">Email Address</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          autoComplete="username"
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />

        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Signing in..." : "LOGIN"}
        </button>
      </form>
    </div>
  );
}
