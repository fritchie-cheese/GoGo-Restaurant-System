import { useState, useEffect } from "react";
import "./App.css";
import CashPayment from "./CashPayment.jsx";
import Receipt from "./Receipt.jsx";
import Transactions from "./Transactions.jsx";
import MenuStock from "./MenuStock.jsx";
import logo from "./assets/logo.png";
import { fetchOrders, sendPayment, fetchStock, DEMO_MODE } from "./api.js";

const USE_BACKEND = !DEMO_MODE;

const METHOD_LABELS = {
  cash: "Cash",
  gcash: "GCash / E-wallet",
  card: "Debit / Credit Card",
};

const initialOrders = [
  {
    id: "ORD-001",
    customer: "Customer 1",
    items: [
      { name: "Chicken and Rice (1pc) + Coke", quantity: 2, price: 130 },
      { name: "Regular Fries", quantity: 1, price: 50 },
    ],
    status: "Pending Payment",
  },
  {
    id: "ORD-002",
    customer: "Customer 2",
    items: [
      { name: "Double Cheeseburger + Sprite (Medium)", quantity: 1, price: 210 },
      { name: "Chocolate Sundae", quantity: 1, price: 50 },
    ],
    status: "Pending Payment",
  },
  {
    id: "ORD-003",
    customer: "Customer 3",
    items: [{ name: "Carbonara + Iced Tea", quantity: 2, price: 99 }],
    status: "Paid",
  },
];

function getTotal(order) {
  const subtotal =
    order.items.reduce((total, item) => total + item.price * item.quantity, 0) ||
    order.grandTotal ||
    0;
  const discount = order.discount || 0;
  return Math.round(subtotal * (1 - discount) * 100) / 100;
}

function statusClass(status) {
  if (status === "Paid") return "status status-paid";
  if (status === "Completed") return "status status-completed";
  return "status status-pending";
}
function getCompletedIds() {
  try {
    return JSON.parse(localStorage.getItem("gogo-completed") || "[]");
  } catch {
    return [];
  }
}

function saveCompletedId(id) {
  try {
    const ids = getCompletedIds();
    if (!ids.includes(id)) {
      localStorage.setItem("gogo-completed", JSON.stringify([...ids, id]));
    }
  } catch {
    // ignore saving errors
  }
}
function App({ session, onLogout }) {
  const [orders, setOrders] = useState(() => {
    if (USE_BACKEND) return [];
    try {
      const saved = localStorage.getItem("gogo-orders");
      return saved ? JSON.parse(saved) : initialOrders;
    } catch {
      return initialOrders;
    }
  });
  const [selectedId, setSelectedId] = useState("ORD-001");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState("dashboard");
  const [stock, setStock] = useState({});

  useEffect(() => {
    if (USE_BACKEND) return;
    try {
      localStorage.setItem("gogo-orders", JSON.stringify(orders));
    } catch {
      // ignore saving errors
    }
  }, [orders]);

  useEffect(() => {
    if (!USE_BACKEND) return;
    let stop = false;

    async function load() {
      try {
        const server = await fetchOrders();
        if (stop) return;
        setOrders((prev) =>
          server.map((o) => {
            const merged = { ...o };
            const old = prev.find((p) => p.id === o.id);
           if (old) {
              ["cash", "change", "method", "reference", "paidAt", "discount"].forEach(
                (k) => {
                  if (merged[k] === undefined) merged[k] = old[k];
                }
              );
            }
            if (getCompletedIds().includes(merged.id) && merged.status === "Paid") {
              merged.status = "Completed";
            }
            return merged;
          })
        );
        try {
          setStock(await fetchStock());
        } catch {
          // stock is optional
        }
      } catch (e) {
        console.error(e);
        if (e.status === 401 || e.status === 403) onLogout();
      }
    }

    load();
    const timer = setInterval(load, 5000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [onLogout]);

  const selectedOrder = orders.find((order) => order.id === selectedId);

  const filteredOrders = orders.filter((order) =>
    order.id.toLowerCase().includes(search.toLowerCase())
  );

  const pendingCount = orders.filter(
    (order) => order.status === "Pending Payment"
  ).length;

  const paidCount = orders.filter((order) => order.status === "Paid").length;

   async function payOrder(orderId, cash) {
    const order = orders.find((o) => o.id === orderId);
    const change = cash - getTotal(order);

    if (USE_BACKEND) {
      try {
        await sendPayment(orderId);
      } catch (e) {
        if (e.status === 401 || e.status === 403) {
          onLogout();
          return;
        }
        alert("Payment was NOT saved to the server: " + e.message);
        return;
      }
    }

    setOrders((currentOrders) =>
      currentOrders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "Paid",
              cash,
              change,
              method: "cash",
              paidAt: new Date().toLocaleString(),
            }
          : o
      )
    );
  }

   function completeOrder() {
    saveCompletedId(selectedId);
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === selectedId ? { ...order, status: "Completed" } : order
      )
    );
  }

  function setDiscount(orderId, rate) {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId ? { ...order, discount: rate } : order
      )
    );
  }

  function cancelOrder(orderId) {
    if (!window.confirm("Cancel this order?")) return;
    setOrders((currentOrders) =>
      currentOrders.filter((order) => order.id !== orderId)
    );
    setSelectedId("");
  }

  function resetOrders() {
    if (!window.confirm("Reset all orders to the sample data?")) return;
    setOrders(initialOrders);
    setSelectedId("ORD-001");
  }

  const pageTitle =
    page === "transactions"
      ? "Transactions"
      : page === "menu"
      ? "Menu & Stock"
      : "Cashier Dashboard";

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <img src={logo} alt="GoGo logo" className="brand-logo" />
          <div>
            <h2>GoGo</h2>
            <p>Restaurant System</p>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <div
          className={page === "dashboard" ? "nav-item active" : "nav-item"}
          onClick={() => setPage("dashboard")}
        >
          <span>▦</span> Cashier Dashboard
        </div>
        <div
          className={page === "transactions" ? "nav-item active" : "nav-item"}
          onClick={() => setPage("transactions")}
        >
          <span>◷</span> Transactions
        </div>
        <div
          className={page === "menu" ? "nav-item active" : "nav-item"}
          onClick={() => setPage("menu")}
        >
          <span>☰</span> Menu &amp; Stock
        </div>

        {!USE_BACKEND && (
          <button className="reset-button" onClick={resetOrders}>
            ↺ Reset Orders
          </button>
        )}
       
        <button className="logout-button" onClick={onLogout}>
          🚪 Log out
        </button>


        <div className="sidebar-bottom">
          <div className="user-avatar">C</div>
          <div>
            <strong>{(session && session.name) || "Cashier"}</strong>
            <p>POS Operator</p>
          </div>
          <span className="online-dot"></span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / Cashier</p>
            <h1>{pageTitle}</h1>
          </div>
          <div className="cashier-badge">
            <span className="online-dot"></span>
            Cashier Station 01
          </div>
        </header>

        {page === "dashboard" && (
          <>
            <section className="welcome">
              <div>
                <p className="eyebrow">RESTAURANT MANAGEMENT</p>
                <h2>Welcome to the Cashier POS</h2>
                <p>
                  Review customer orders, process payments, and manage order
                  transactions in one place.
                </p>
              </div>
              <div className="welcome-icon" aria-hidden="true">
                <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M3 11h18a9 9 0 0 1-9 9 9 9 0 0 1-9-9Z"
                    fill="#FFF8EB"
                  />
                  <path
                    d="M7 7c0-1.5 2-1.5 2-3M12 7c0-1.5 2-1.5 2-3M17 7c0-1.5 2-1.5 2-3"
                    stroke="#FFE8B8"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <span>Total Orders</span>
                  <span className="stat-icon purple">▤</span>
                </div>
                <h2>{orders.length}</h2>
                <p>All registered orders</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Pending Payments</span>
                  <span className="stat-icon orange">◷</span>
                </div>
                <h2>{pendingCount}</h2>
                <p>Awaiting payment</p>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <span>Paid Orders</span>
                  <span className="stat-icon green">✓</span>
                </div>
                <h2>{paidCount}</h2>
                <p>Payments recorded</p>
              </div>
            </section>

            <section className="orders-section">
              <div className="section-heading">
                <div>
                  <h2>Customer Orders</h2>
                  <p>Select an order to view its details.</p>
                </div>

                <input
                  className="search-input"
                  type="text"
                  placeholder="Search order ID..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <div className="content-grid">
                <div className="orders-panel">
                  <div className="panel-title">
                    <h3>Order List</h3>
                    <span>{filteredOrders.length} orders</span>
                  </div>

                  {filteredOrders.length === 0 ? (
                    <p className="empty-message">No matching orders found.</p>
                  ) : (
                    filteredOrders.map((order) => (
                      <button
                        key={order.id}
                        className={
                          selectedId === order.id
                            ? "order-row selected"
                            : "order-row"
                        }
                        onClick={() => setSelectedId(order.id)}
                      >
                        <div className="order-symbol">▤</div>
                        <div className="order-info">
                          <strong>{order.id}</strong>
                          <p>{order.customer}</p>
                          <span className={statusClass(order.status)}>
                            {order.status}
                          </span>
                        </div>
                        <div className="order-price">
                          ₱{getTotal(order).toFixed(2)}
                        </div>
                      </button>
                    ))
                  )}
                </div>

                <div className="details-panel">
                  {selectedOrder ? (
                    <>
                      <div className="panel-title details-title">
                        <div>
                          <p className="eyebrow">ORDER DETAILS</p>
                          <h3>{selectedOrder.id}</h3>
                        </div>
                        <span className={statusClass(selectedOrder.status)}>
                          {selectedOrder.status}
                        </span>
                      </div>

                      <p className="customer-name">
                        Customer: {selectedOrder.customer}
                      </p>
                      <p className="customer-name">
                        Payment:{" "}
                        {selectedOrder.method
                          ? METHOD_LABELS[selectedOrder.method]
                          : "Not chosen yet"}
                      </p>

                      <div className="items-heading">
                        <span>Item</span>
                        <span>Qty</span>
                        <span>Subtotal</span>
                      </div>

                      {selectedOrder.items.map((item, index) => (
                        <div className="item-row" key={index}>
                          <div>
                            <strong>{item.name}</strong>
                            <p>₱{item.price.toFixed(2)} each</p>
                          </div>
                          <span>{item.quantity}</span>
                          <strong>
                            ₱{(item.price * item.quantity).toFixed(2)}
                          </strong>
                        </div>
                      ))}

                      <div className="discount-row">
                        <span>Discount</span>
                        <select
                          value={selectedOrder.discount || 0}
                          onChange={(e) =>
                            setDiscount(selectedOrder.id, Number(e.target.value))
                          }
                          disabled={selectedOrder.status !== "Pending Payment"}
                        >
                          <option value={0}>None</option>
                          <option value={0.2}>Senior / PWD (20%)</option>
                        </select>
                      </div>

                      <div className="total-row">
                        <span>Total Amount</span>
                        <strong>₱{getTotal(selectedOrder).toFixed(2)}</strong>
                      </div>

                      {DEMO_MODE && (
                        <div className="payment-note">
                          <span>ⓘ</span>
                          <p>
                            Demo mode: payment status changes locally and is not
                            connected to a real payment system.
                          </p>
                        </div>
                      )}

                      <CashPayment
                        key={selectedOrder.id}
                        order={selectedOrder}
                        total={getTotal(selectedOrder)}
                        onPay={payOrder}
                      />

                      <Receipt
                        order={selectedOrder}
                        total={getTotal(selectedOrder)}
                      />

                      <div className="action-buttons">
                        <button
                          className="complete-button"
                          onClick={completeOrder}
                          disabled={selectedOrder.status !== "Paid"}
                        >
                          Complete Order
                        </button>
                        <button
                          className="cancel-button"
                          onClick={() => cancelOrder(selectedOrder.id)}
                          disabled={selectedOrder.status !== "Pending Payment"}
                        >
                          Cancel Order
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="empty-details">
                      <span>▤</span>
                      <h3>Select an order</h3>
                      <p>Choose an order from the list to see its details.</p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </>
        )}

        {page === "transactions" && (
          <Transactions orders={orders} getTotal={getTotal} />
        )}

        {page === "menu" && <MenuStock stock={stock} />}

        <footer>Restaurant Cashier POS · Student Project Prototype</footer>
      </main>
    </div>
  );
}

export default App;