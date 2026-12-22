
export const DEMO_MODE = false;

const BASE_URL = "";

const LOGIN_PATH = "/auth/login";
const ORDERS_PATH = "/api/orders";
const PAYMENT_PATH = (id) =>
  `/api/orders/${encodeURIComponent(id)}/confirm-payment`;
const STOCK_PATH = "/api/stock";

const SESSION_KEY = "gogo-session";

// ---------- SESSION ----------
export function getSession() {
  try {
    const session = sessionStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  } catch {
    return null;
  }
}

function saveSession(session) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {}
}

export function logout() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {}
}

// ---------- JWT ----------
function decodeJwt(token) {
  try {
    const payload = token.split(".")[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    return JSON.parse(atob(payload));
  } catch {
    return {};
  }
}

function isCashier(role) {
  if (!role) return true;

  const roles = Array.isArray(role) ? role : [role];

  return roles.some((r) =>
    String((r && r.role) || r)
      .toLowerCase()
      .includes("cashier")
  );
}

// ---------- HEADERS ----------
function authHeaders() {
  const session = getSession();

  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(session?.token && session.token !== "cookie"
      ? { Authorization: `Bearer ${session.token}` }
      : {}),
  };
}

// ---------- REQUEST ----------
async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(BASE_URL + path, {
      ...options,
      headers: {
        ...authHeaders(),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error(
      "Cannot reach the backend. Check the Cloudflare tunnel and Vite proxy."
    );
  }

  if (!response.ok) {
    let detail = "";

    try {
      const data = await response.json();
      detail = data.message || data.error || data.detail || "";
    } catch {}

    const error = new Error(
      `Server error ${response.status}${
        detail ? ": " + detail : ""
      }`
    );

    error.status = response.status;
    throw error;
  }

  return response.json().catch(() => ({}));
}

// ---------- LOGIN ----------
export async function login(email, password) {
  let response;

  try {
    response = await fetch(BASE_URL + LOGIN_PATH, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error(
      "Cannot reach the server. Check the Cloudflare tunnel and Vite proxy."
    );
  }

  let data = {};

  try {
    data = await response.json();
  } catch {}

  if (!response.ok) {
    throw new Error(
      `Login rejected (${response.status}). ${
        data.message || data.error || ""
      }`
    );
  }

  const token =
    data.token ||
    data.access_token ||
    data.jwt ||
    data.data?.token ||
    data.data?.access_token;

  if (!token) {
    throw new Error("Login response did not contain an access token.");
  }

  const claims = decodeJwt(token);

  const role =
    data.user?.role ||
    data.user?.roles ||
    data.role ||
    data.roles ||
    claims.role ||
    claims.roles;

  if (!isCashier(role)) {
    throw new Error("This account is not a Cashier account.");
  }

  const session = {
    token,
    role,
    name:
      data.user?.name ||
      data.user?.full_name ||
      data.full_name ||
      claims.name ||
      email,
  };

  saveSession(session);
  return session;
}

// ---------- HELPERS ----------
function num(value) {
  const result = Number(value);
  return Number.isFinite(result) ? result : 0;
}

// ---------- ORDER ITEMS ----------
function getOrderItems(raw) {
  let items =
    raw.items ??
    raw.order_items ??
    raw.line_items ??
    [];

  if (typeof items === "string") {
    try {
      items = JSON.parse(items);
    } catch {
      items = [];
    }
  }

  if (!Array.isArray(items)) return [];

  return items.map((item) => {
    const quantity =
      num(item.qty ?? item.quantity ?? 1) || 1;

    const price = num(
      item.rate ??
      item.price ??
      item.unit_price ??
      item.basic_rate ??
      (item.amount !== undefined
        ? num(item.amount) / quantity
        : 0)
    );

    return {
      name:
        item.item_name ||
        item.name ||
        item.item_code ||
        "Unnamed Item",

      quantity,
      price,
      amount: num(item.amount) || price * quantity,
    };
  });
}

// ---------- ORDER MAPPING ----------
function toOrder(raw) {
  if (!raw || typeof raw !== "object") return null;

  const items = getOrderItems(raw);

  const grandTotal = num(
    raw.grand_total ??
    raw.rounded_total ??
    raw.total ??
    raw.total_amount ??
    raw.net_total ??
    raw.base_grand_total
  );

  const paidStatuses = [
    "paid",
    "to deliver and bill",
    "to bill",
    "to deliver",
    "completed",
  ];

  const status = String(raw.status || "").toLowerCase();

  const paid =
    String(raw.payment_status || "").toLowerCase() === "paid" ||
    String(raw.custom_payment_status || "").toLowerCase() === "paid" ||
    Number(raw.docstatus) === 1 ||
    paidStatuses.includes(status);

  return {
    id: raw.name || raw.id || raw.order_id,

    createdAt:
      raw.creation ||
      raw.created_at ||
      raw.createdAt ||
      raw.transaction_date ||
      null,

    customer:
      raw.customer_name ||
      raw.customer ||
      "Customer",

    items,
    grandTotal,

    status: paid ? "Paid" : "Pending Payment",

    method:
      raw.payment_method || raw.mode_of_payment,

    reference: raw.reference_no || undefined,

    kitchenStatus:
      raw.kitchen_status ||
      raw.custom_kitchen_status ||
      "",
  };
}

// ---------- EXTRACT ORDER LIST ----------
function extractOrders(data) {
  if (Array.isArray(data)) return data;

  if (!data || typeof data !== "object") return [];

  for (const key of ["orders", "data", "results"]) {
    if (Array.isArray(data[key])) {
      return data[key];
    }

    if (
      data[key] &&
      typeof data[key] === "object"
    ) {
      const result = extractOrders(data[key]);
      if (result.length) return result;
    }
  }

  return [];
}

// ---------- ORDERS ----------
export async function fetchOrders() {
  const data = await request(ORDERS_PATH);

  return extractOrders(data)
    .map(toOrder)
    .filter((order) => order && order.id);
}

// ---------- PAYMENT ----------
export async function sendPayment(orderId) {
  return request(PAYMENT_PATH(orderId), {
    method: "POST",
    body: JSON.stringify({}),
  });
}

// ---------- STOCK ----------
export async function fetchStock() {
  try {
    const data = await request(STOCK_PATH);

    const list = Array.isArray(data)
      ? data
      : data.stock || data.data || data.items || [];

    const stockMap = {};

    if (!Array.isArray(list)) return {};

    list.forEach((item) => {
      const name =
        item.item_name ||
        item.name ||
        item.item_code;

      if (name) {
        stockMap[name] =
          item.actual_qty ??
          item.quantity ??
          item.qty ??
          0;
      }
    });

    return stockMap;
  } catch {
    return {};
  }
}

// ---------- MENU ----------
export async function fetchMenu() {
  const data = await request("/api/menu");

  return Array.isArray(data)
    ? data
    : data.items || data.data || [];
}
