
import { useEffect, useState } from "react";
import "./App.css";
import KitchenLogin from "./KitchenLogin";
import { loginKitchenStaff } from "./services/authService";
import {
  getKitchenOrders,
  updateKitchenOrderStatus,
} from "./services/kitchenService";

const columns = [
  { status: "PENDING", title: "New Orders" },
  { status: "PREPARING", title: "Preparing" },
  { status: "READY", title: "Ready" },
];

// Convert Jamie's ERPNext response into the format used by the UI.
function formatKitchenOrders(apiOrders) {
  return apiOrders.map((order) => {
    const createdAt = new Date(
      order.creation.replace(" ", "T")
    );

    return {
      id: order.name,
      status: (order.custom_kitchen_status || "PENDING").toUpperCase(),
      time: Number.isNaN(createdAt.getTime())
        ? order.creation
        : createdAt.toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit",
          }),
      createdAt: Number.isNaN(createdAt.getTime())
        ? 0
        : createdAt.getTime(),
      items: (order.items || []).map((item) => ({
        name: item.item_name || item.item_code,
        quantity: item.qty,
      })),
    };
  });
}

function OrderCard({ order, onUpdate, updating }) {
  return (
    <article className="order-card">
      <div className="order-card-header">
        <div>
          <span className="order-label">ORDER</span>
          <h3>#{order.id}</h3>
        </div>

        <span className={`status-badge ${order.status.toLowerCase()}`}>
          {order.status === "PENDING" ? "NEW" : order.status}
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

      {order.status === "PENDING" && (
        <button
          className="order-button"
          disabled={updating}
          onClick={() => onUpdate(order.id, "PREPARING")}
        >
          {updating ? "Updating..." : "Start Preparing"}
        </button>
      )}

      {order.status === "PREPARING" && (
        <button
          className="order-button"
          disabled={updating}
          onClick={() => onUpdate(order.id, "READY")}
        >
          {updating ? "Updating..." : "Mark as Ready"}
        </button>
      )}
    </article>
  );
}

export default function App() {
  const [orders, setOrders] = useState([]);

  const [token, setToken] = useState(null);
  const [staff, setStaff] = useState(null);

  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  // Fetch real orders after successful login.
  useEffect(() => {
    if (!token) return;

    let cancelled = false;

    const fetchOrders = async () => {
      setOrdersLoading(true);
      setOrdersError("");

      try {
        const result = await getKitchenOrders(token);

        if (!Array.isArray(result?.orders)) {
          throw new Error("Invalid kitchen orders response.");
        }

        const formattedOrders = formatKitchenOrders(result.orders);

        if (!cancelled) {
          setOrders(formattedOrders);
        }
      } catch (error) {
        if (!cancelled) {
          setOrdersError(
            error.message || "Unable to load kitchen orders."
          );
        }
      } finally {
        if (!cancelled) {
          setOrdersLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleLogin = async ({ email, password }) => {
    setLoginLoading(true);
    setLoginError("");

    try {
      const result = await loginKitchenStaff(email, password);

      setOrders([]);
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
    setOrders([]);
    setOrdersError("");
    setLoginError("");
  };

  // Update kitchen status through Jamie's PATCH API.
  const updateOrder = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    setOrdersError("");

    try {
      await updateKitchenOrderStatus(
        token,
        orderId,
        newStatus
      );

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );
    } catch (error) {
      setOrdersError(
        error.message || "Unable to update kitchen order."
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Show login until authentication succeeds.
  if (!token) {
    return (
      <KitchenLogin
        onLogin={handleLogin}
        loading={loginLoading}
        error={loginError}
      />
    );
  }

  // Show active kitchen orders, oldest first.
  const activeOrders = orders
    .filter((order) =>
      ["PENDING", "PREPARING", "READY"].includes(order.status)
    )
    .sort((a, b) => a.createdAt - b.createdAt);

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

        {ordersLoading && (
          <p>Loading kitchen orders...</p>
        )}

        {ordersError && (
          <p role="alert" className="error-message">
            {ordersError}
          </p>
        )}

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
                        updating={updatingOrderId === order.id}
                      />
                    ))
                  ) : (
                    <div className="empty-state">
                      {ordersLoading
                        ? "Loading orders..."
                        : "No orders here"}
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
