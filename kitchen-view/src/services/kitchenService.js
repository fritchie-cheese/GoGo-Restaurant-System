
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Retrieve active paid/approved orders.
export async function getKitchenOrders(token) {
  if (!token) {
    throw new Error("Authentication token is required.");
  }

  const response = await fetch(
    `${API_BASE_URL}/REPLACE_WITH_JAMIE_GET_ORDERS_ENDPOINT`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Unable to retrieve kitchen orders.");
  }

  return response.json();
}

// Update an order's kitchen status.
export async function updateKitchenOrderStatus(token, orderId, status) {
  if (!token) {
    throw new Error("Authentication token is required.");
  }

  if (!["PREPARING", "READY"].includes(status)) {
    throw new Error("Invalid kitchen status.");
  }

  const response = await fetch(
    `${API_BASE_URL}/REPLACE_WITH_JAMIE_UPDATE_ENDPOINT/${orderId}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    }
  );

  if (!response.ok) {
    throw new Error("Unable to update kitchen order.");
  }

  return response.json();
}
