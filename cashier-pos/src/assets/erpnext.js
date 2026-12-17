// ===== CHANGE ME to match your confirmed API requirements =====
const KITCHEN_FIELD = "custom_kitchen_status"; // custom field name on Sales Order
const MODE_OF_PAYMENT = {
  cash: "Cash",
  gcash: "GCash",
  card: "Credit Card",
};
// ===============================================================

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`ERPNext ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json();
}

function toOrder(so) {
  const grandTotal = so.grand_total || 0;
  const paid = grandTotal > 0 && (so.advance_paid || 0) >= grandTotal;
  return {
    id: so.name,
    customer: so.customer_name || so.customer,
    items: (so.items || []).map((i) => ({
      name: i.item_name,
      quantity: i.qty,
      price: i.rate,
    })),
    status: paid ? "Paid" : "Pending Payment",
    kitchenStatus: so[KITCHEN_FIELD] || "",
    grandTotal,
  };
}

// GET: incoming orders (Sales Orders that are not cancelled)
export async function fetchOrders() {
  const filters = encodeURIComponent(JSON.stringify([["docstatus", "!=", 2]]));
  const list = await api(
    `/api/resource/${encodeURIComponent("Sales Order")}?fields=["name"]&filters=${filters}&order_by=creation%20desc&limit_page_length=50`
  );
  const docs = await Promise.all(
    list.data.map((row) =>
      api(`/api/resource/${encodeURIComponent("Sales Order")}/${encodeURIComponent(row.name)}`)
    )
  );
  return docs.map((d) => toOrder(d.data));
}

// POST: record a payment (cash, gcash, card) against a Sales Order
export async function recordPayment(orderId, method, reference) {
  // 1. ERPNext pre-fills a Payment Entry for this Sales Order
  const pre = await api(
    `/api/method/erpnext.accounts.doctype.payment_entry.payment_entry.get_payment_entry?dt=${encodeURIComponent("Sales Order")}&dn=${encodeURIComponent(orderId)}`
  );
  const entry = pre.message;

  // 2. Fill in how it was paid
  entry.mode_of_payment = MODE_OF_PAYMENT[method];
  entry.reference_no = reference || orderId;
  entry.reference_date = new Date().toISOString().slice(0, 10);

  // 3. Save it, then submit it
  const saved = await api(`/api/resource/${encodeURIComponent("Payment Entry")}`, {
    method: "POST",
    body: JSON.stringify(entry),
  });
  await api("/api/method/frappe.client.submit", {
    method: "POST",
    body: JSON.stringify({ doc: saved.data }),
  });
}