
import { useState } from "react";
import "./KitchenLogin.css";

export default function KitchenLogin({ onLogin, loading = false, error = "" }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!username.trim() || !password) {
      return;
    }

    onLogin?.({ username: username.trim(), password });
  };

  return (
    <div className="kitchen-login">
      <form className="kitchen-login-card" onSubmit={handleSubmit}>
        <img src="/logo.png" alt="GoGo Logo" className="login-logo" />

        <h1>Kitchen Staff Login</h1>
        <p>Sign in to access the Kitchen View.</p>

        <label htmlFor="username">Username</label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter your username"
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />

        {error && <p className="login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Signing in..." : "LOGIN"}
        </button>
      </form>
    </div>
  );
}
