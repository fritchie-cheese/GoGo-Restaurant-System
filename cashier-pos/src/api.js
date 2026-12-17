// ===== FILL IN after Jamie replies =====
export const DEMO_MODE = true; // true = no backend, login: cashier / 1234. Set to false when connected.

const BASE_URL = "http://localhost:3000"; // CHANGE ME
const CASHIER_ROLE = "Cashier";           // CHANGE ME (exact role name)
const UPDATE_METHOD = "PATCH";            // CHANGE ME

const ENDPOINTS = {
  login: "/CHANGE_ME/login",
  getOrders: "/CHANGE_ME/orders",
  confirmCash: (id) => `/CHANGE_ME/orders/${id}/payment`,
  getStock: "/CHANGE_ME/stock",
};

// Login response -> session. Change the right-hand names to match Jamie's JSON.
function toSession(data) {
  return {
    token: data.token,
    name: (data.user && data.user.name) || "Cashier",
    role: data.user && data.user.role,
  };
}

// Backend order -> the shape your screen uses.
function toOrder(raw) {
  return {
    id: raw.id,
    customer: raw.customer,
    items: (raw.items || []).map((i) => ({
      name: i.name,
      quantity: i.quantity,
      price: i.price,
    })),
    status: raw.payment_status === "Paid" ? "Paid" : "Pending Payment",
    method: raw.payment_method ? String(raw.payment_method).toLowerCase() : undefined, // "cash" | "gcash" | "card"
    reference: raw.reference_no || undefined,
    kitchenStatus: raw.kitchen_status || "",
  };
}
// =======================================

const SESSION_KEY = "gogo-session";

export function getSession() {
  try {
    const s = sessionStorage.getItem(SESSION_KEY);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

function saveSession(s) {
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(s)); } catch { /* ignore */ }
}

export function logout() {
  try { sessionStorage.removeItem(SESSION_KEY); } catch { /* ignore */ }
}

function authHeaders() {
  const s = getSession();
  return {
    "Content-Type": "application/json",
    ...(s && s.token ? { Authorization: `Bearer ${s.token}` } : {}),
  };
}

async function request(path, options = {}) {
  const res = await fetch(BASE_URL + path, { ...options, headers: authHeaders() });
  if (!res.ok) {
    const err = new Error("Server error " + res.status);
    err.status = res.status;
    throw err;
  }
  return res.json().catch(() => ({}));
}

export async function login(username, password) {
  if (DEMO_MODE) {
    if (username === "cashier" && password === "1234") {
      const s = { token: "demo", name: "Demo Cashier", role: CASHIER_ROLE };
      saveSession(s);
      return s;
    }
    throw new Error("Wrong username or password. (Demo: cashier / 1234)");
  }

  let data;
  try {
    data = await request(ENDPOINTS.login, {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  } catch (e) {
    throw new Error(
      e.status === 401 || e.status === 403
        ? "Wrong username or password."
        : "Cannot reach the server."
    );
  }
  const s = toSession(data);
  if (!s.token) throw new Error("Login failed.");
  if (s.role !== CASHIER_ROLE) throw new Error("This account is not a Cashier account.");
  saveSession(s);
  return s;
}

export async function fetchOrders() {
  const data = await request(ENDPOINTS.getOrders);
  const list = Array.isArray(data) ? data : data.data || data.orders || [];
  return list.map(toOrder);
}

// Cash only. Online payments are confirmed by the backend, not by the cashier.
export async function sendPayment(orderId, payment) {
  return request(ENDPOINTS.confirmCash(orderId), {
    method: UPDATE_METHOD,
    body: JSON.stringify({
      payment_status: "Paid",
      payment_method: "cash",
      amount_paid: payment.cash,
      change: payment.change,
    }),
  });
}

export async function fetchStock() {
  if (DEMO_MODE) return {};
  const data = await request(ENDPOINTS.getStock);
  const list = Array.isArray(data) ? data : data.data || data.stock || [];
  const map = {};
  list.forEach((r) => { map[r.name] = r.quantity; }); // CHANGE ME to Jamie's field names
  return map;
}