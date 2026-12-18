
import { useState } from "react";
import "./App.css";
import KitchenLogin from "./KitchenLogin";
import { loginKitchenStaff } from "./services/authService";

const initialOrders = [
  {
    id: 101,
    paymentStatus: "PAID",
    status: "RECEIVED",
    time: "9:41 PM",
    createdAt: 1,
    items: [
      { name: "Classic Burger", quantity: 2 },
      { name: "French Fries", quantity: 1 },
      { name: "Iced Tea", quantity: 2 },
    ],
  },
  {
    id: 102,
    paymentStatus: "PAID",
    status: "PREPARING",
    time: "9:43 PM",
    createdAt: 2,
    items: [
      { name: "Chicken Rice", quantity: 1 },
      { name: "Lemonade", quantity: 1 },
    ],
  },
  {
    id: 103,
    paymentStatus: "PENDING",
    status: "RECEIVED",
    time: "9:45 PM",
    createdAt: 3,
    items: [
      { name: "Cheeseburger", quantity: 2 },
      { name: "Potato Wedges", quantity: 1 },
    ],
  },
  {
    id: 104,
    paymentStatus: "APPROVED",
    status: "READY",
    time: "9:46 PM",
    createdAt: 4,
    items: [
      { name: "Spaghetti", quantity: 2 },
      { name: "Orange Juice", quantity: 2 },
    ],
  },
  {
    id: 105,
    paymentStatus: "PAID",
    status: "COMPLETED",
    time: "9:48 PM",
    createdAt: 5,
    items: [
      { name: "Chicken Burger", quantity: 1 },
      { name: "Iced Tea", quantity: 1 },
    ],
  },
  {
    id: 106,
    paymentStatus: "CANCELLED",
    status: "CANCELLED",
    time: "9:50 PM",
    createdAt: 6,
    items: [
      { name: "Cheeseburger", quantity: 1 },
    ],
  },
];

const columns = [
  { status: "RECEIVED", title: "New Orders" },
  { status: "PREPARING", title: "Preparing" },
  { status: "READY", title: "Ready" },
];

function OrderCard({ order, onUpdate }) {
  return (
    <article className="order-card">
      <div className="order-card-header">
        <div>
          <span className="order-label">ORDER</span>
          <h3>#{order.id}</h3>
        </div>

        <span className={`status-badge ${order.status.toLowerCase()}`}>
          {order.status === "RECEIVED" ? "NEW" : order.status}
        </span>
      </div>

      <p className="order-time">
        ◷ Received at {order.time}
      </p>

      <div className="order-items">
        <p className="items-title">Order Items</p>

        {order.items.map((item, index) => (
          <div
            className="order-item"
            key={`${item.name}-${index}`}
          >
            <span className="quantity">
              {item.quantity}×
            </span>
            <span>{item.name}</span>
          </div>
        ))}
      </div>

      {order.status === "RECEIVED" && (
        <button
          className="order-button"
          onClick={() => onUpdate(order.id, "PREPARING")}
        >
          Start Preparing
        </button>
      )}

      {order.status === "PREPARING" && (
        <button
          className="order-button"
          onClick={() => onUpdate(order.id, "READY")}
        >
          Mark as Ready
        </button>
      )}
    </article>
  );
}

export default function App() {
  const [orders, setOrders] = useState(initialOrders);

  const [token, setToken] = useState(null);
  const [staff, setStaff] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const handleLogin = async ({ email, password }) => {
    setLoginLoading(true);
    setLoginError("");

    try {
      const result = await loginKitchenStaff(email, password);

      setToken(result.token);
      setStaff(result.user);
    } catch (error) {
      setLoginError(
        error.message || "Unable to sign in. Please try again."
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    setToken(null);
    setStaff(null);
    setLoginError("");
  };

  // Show the login page until authentication succeeds.
  if (!token) {
    return (
      <KitchenLogin
        onLogin={handleLogin}
        loading={loginLoading}
        error={loginError}
      />
    );
  }

  // Show only paid or approved active orders.
  // Sort the oldest orders first.
  const activeOrders = orders
    .filter(
      (order) =>
        ["PAID", "APPROVED"].includes(order.paymentStatus) &&
        ["RECEIVED", "PREPARING", "READY"].includes(order.status)
    )
    .sort((a, b) => a.createdAt - b.createdAt);

  // Local sample-order update for now.
  const updateOrder = (id, newStatus) => {
    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        order.id === id
          ? { ...order, status: newStatus }
          : order
      )
    );
  };

  return (
    <main className="app">
      <header className="top-header">
        <div className="brand">
          <img
            src="/logo.png"
            alt="GoGo Logo"
            className="brand-logo"
          />

          <div className="brand-text">
            <h1>GoGo</h1>
            <p>Good Mood, Good Plate</p>
          </div>
        </div>

        <div className="header-actions">
          <h2 className="system-title">
            Kitchen Display System
          </h2>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            LOGOUT
          </button>
        </div>
      </header>

      <section className="dashboard">
        <div className="dashboard-intro">
          <div>
            <h2>Kitchen View</h2>
            <p>Manage and track your active orders.</p>
            {staff?.email && (
              <p className="staff-email">
                Signed in as {staff.email}
              </p>
            )}
          </div>

          <div className="active-orders">
            <span className="live-dot"></span>
            {activeOrders.length} Active Orders
          </div>
        </div>

        <div className="orders-board">
          {columns.map((column) => {
            const columnOrders = activeOrders.filter(
              (order) => order.status === column.status
            );

            return (
              <section
                className="order-column"
                key={column.status}
              >
                <div className="column-heading">
                  <h2>{column.title}</h2>
                  <span className="order-count">
                    {columnOrders.length}
                  </span>
                </div>

                <div className="column-orders">
                  {columnOrders.length > 0 ? (
                    columnOrders.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        onUpdate={updateOrder}
                      />
                    ))
                  ) : (
                    <div className="empty-state">
                      No orders here
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </main>
  );
}
