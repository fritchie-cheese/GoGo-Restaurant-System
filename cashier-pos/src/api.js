
// ================= SETTINGS =================
export const DEMO_MODE = false; // real backend only

const BASE_URL = ""; // empty = go through the Vite proxy (see vite.config.js)

const LOGIN_PATH = "/auth/login";
const ORDERS_PATH = "/api/orders";
const PAYMENT_PATH = (id) => `/api/orders/${encodeURIComponent(id)}/confirm-payment`;
const STOCK_PATH = "/api/stock"; // still a guess; stock is optional
// ============================================

const SESSION_KEY = "gogo-session";

// ---------- Session ----------
export function getSession() {
  try {
    const s = sessionStorage.getItem(SESSION_KEY);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

function saveSession(s) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}

export function logout() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

function decodeJwt(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload));
  } catch {
    return {};
  }
}

function isCashier(role) {
  if (!role) return true;
  const list = Array.isArray(role) ? role : [role];
  return list.some((r) =>
    String((r && r.role) || r).toLowerCase().includes("cashier")
  );
}

function authHeaders() {
  const s = getSession();
  return {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(s && s.token && s.token !== "cookie"
      ? { Authorization: `Bearer ${s.token}` }
      : {}),
  };
}

// ---------- Generic request ----------
async function request(path, options = {}) {
  const res = await fetch(BASE_URL + path, {
    ...options,
    headers: {
      ...authHeaders(),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    let detail = "";
    try {
      const data = await res.json();
      detail = data.message || data.error || data.detail || "";
      if (typeof detail !== "string") detail = JSON.stringify(detail);
    } catch {
      // response was not JSON
    }

    const err = new Error(
      `Server error ${res.status}${detail ? ": " + detail : ""}`
    );
    err.status = res.status;
    throw err;
  }

  return res.json().catch(() => ({}));
}

// ---------- LOGIN ----------
export async function login(email, password) {
  let res;

  try {
    res = await fetch(BASE_URL + LOGIN_PATH, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error(
      "Cannot reach the server. Check the tunnel address in vite.config.js and restart."
    );
  }

  let data = {};

  try {
    data = await res.json();
  } catch {
    // not JSON
  }

  if (res.status === 530 || res.status === 502 || res.status === 503) {
    throw new Error(
      `Server is offline (status ${res.status}). Ask Jamie to restart the tunnel.`
    );
  }

  if (res.status === 404) {
    throw new Error("Login address not found (404). Check vite.config.js has /auth.");
  }

  const token =
    data.token ||
    data.access_token ||
    data.jwt ||
    (data.data && (data.data.token || data.data.access_token));

  if (!res.ok || !token) {
    const msg = data.message || data.error || data.detail || "";
    throw new Error(
      `Login rejected (${res.status}). ${typeof msg === "string" ? msg : ""}`.trim()
    );
  }

  const claims = decodeJwt(token);

  const role =
    (data.user && (data.user.role || data.user.roles)) ||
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
      (data.user && (data.user.name || data.user.full_name)) ||
      data.full_name ||
      claims.name ||
      email,
  };

  saveSession(session);
  return session;
}

// ---------- ORDERS ----------
function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

const PAID_STATUSES = [
  "paid",
  "to deliver and bill",
  "to bill",
  "to deliver",
  "completed",
];

function toOrder(raw) {
  const rawItems = raw.items || raw.order_items || raw.line_items || [];

  const items = rawItems.map((i) => {
    const qty = num(i.qty ?? i.quantity ?? 1) || 1;

    const price =
      i.rate ??
      i.price ??
      i.unit_price ??
      i.basic_rate ??
      (i.amount !== undefined ? num(i.amount) / qty : 0);

    return {
      name: i.item_name || i.name || i.item_code,
      quantity: qty,
      price: num(price),
    };
  });

  const grandTotal = num(
    raw.grand_total ??
      raw.rounded_total ??
      raw.total ??
      raw.total_amount ??
      raw.net_total ??
      raw.base_grand_total
  );

  const paid =
    raw.payment_status === "Paid" ||
    raw.custom_payment_status === "Paid" ||
    Number(raw.docstatus) === 1 ||
    PAID_STATUSES.includes(String(raw.status || "").toLowerCase());

  const methodRaw = raw.payment_method || raw.mode_of_payment;

  return {
    id: raw.name || raw.id || raw.order_id,

    // NEW: Preserve the order creation date from the backend.
    createdAt:
      raw.creation ||
      raw.created_at ||
      raw.createdAt ||
      raw.transaction_date ||
      null,

    customer: raw.customer_name || raw.customer || "Customer",
    items,
    grandTotal,
    status: paid ? "Paid" : "Pending Payment",
    method: methodRaw ? String(methodRaw).toLowerCase() : undefined,
    reference: raw.reference_no || undefined,
    kitchenStatus: raw.kitchen_status || raw.custom_kitchen_status || "",
  };
}

export async function fetchOrders() {
  const data = await request(ORDERS_PATH);

  const list = Array.isArray(data)
    ? data
    : data.orders || data.data || data.items || [];

  return list.map(toOrder);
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

    const map = {};

    list.forEach((r) => {
      map[r.item_name || r.name || r.item_code] =
        r.actual_qty ?? r.quantity ?? r.qty;
    });

    return map;
  } catch {
    return {};
  }
}

// ---------- MENU ----------
export async function fetchMenu() {
  const res = await fetch("/api/menu");

  if (!res.ok) {
    throw new Error("Menu error " + res.status);
  }

  const data = await res.json();

  return Array.isArray(data) ? data : data.items || [];
}
