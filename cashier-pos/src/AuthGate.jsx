import { useState } from "react";
import Login from "./Login.jsx";
import { getSession, logout } from "./api.js";

function AuthGate({ children }) {
  const [session, setSession] = useState(getSession());

  function handleLogout() {
    logout();
    setSession(null);
  }

  if (!session) return <Login onLogin={setSession} />;
  return children(session, handleLogout);
}

export default AuthGate;