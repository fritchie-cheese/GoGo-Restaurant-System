
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/$/, "");

// Retrieve kitchen orders from the backend.
export async function getKitchenOrders(token) {
  if (!token) {
    throw new Error("Authentication token is required.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/kitchen/orders`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message || "Unable to retrieve kitchen orders."
    );
  }

  return result;
}

// Update an order's kitchen status.
export async function updateKitchenOrderStatus(token, orderId, status) {
  if (!token) {
    throw new Error("Authentication token is required.");
  }

  if (!["PREPARING", "READY", "COMPLETED"].includes(status)) {
    throw new Error("Invalid kitchen status.");
  }

  if (!orderId) {
    throw new Error("Order ID is required.");
  }

  const response = await fetch(
    `${API_BASE_URL}/auth/orders/${encodeURIComponent(orderId)}/kitchen-status`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ status }),
    }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.message || "Unable to update kitchen order."
    );
  }

  return result;
}
