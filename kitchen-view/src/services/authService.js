
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
).replace(/\/$/, "");

const REQUIRED_ROLE = "GoGo Kitchen Staff";

export async function loginKitchenStaff(email, password) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });
  } catch {
    throw new Error(
      "Cannot connect to the login server. Please check the backend connection."
    );
  }

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message ||
      result?.error ||
      "Login failed. Please check your email and password."
    );
  }

  if (!result) {
    throw new Error("Invalid response from the login server.");
  }

  // Check the exact response fields provided by Jamie.
  if (!result.token) {
    throw new Error("JWT token is missing from the login response.");
  }

  if (result.tokenType !== "Bearer") {
    throw new Error("Unexpected token type received from the server.");
  }

  if (result.role !== REQUIRED_ROLE) {
    throw new Error(
      "Access denied. Only GoGo Kitchen Staff accounts can access Kitchen View."
    );
  }

  return {
    token: result.token,
    user: {
      email: result.user,
      role: result.role,
    },
    tokenType: result.tokenType,
    expiresIn: result.expiresIn,
  };
}
