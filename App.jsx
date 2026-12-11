
import { useState } from "react";
import "./App.css";
import Menu from "./Menu.jsx";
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
    items: [
      { name: "Carbonara + Iced Tea", quantity: 2, price: 99 },
    ],
    status: "Paid",
  },
];

function getTotal(order) {
  return order.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
}

function App() {
  const [orders, setOrders] = useState(initialOrders);
  const [selectedId, setSelectedId] = useState("ORD-001");
  const [search, setSearch] = useState("");

  const selectedOrder = orders.find(
    (order) => order.id === selectedId
  );

  const filteredOrders = orders.filter((order) =>
    order.id.toLowerCase().includes(search.toLowerCase())
  );

  const pendingCount = orders.filter(
    (order) => order.status === "Pending Payment"
  ).length;

  const paidCount = orders.filter(
    (order) => order.status === "Paid"
  ).length;

  function markAsPaid() {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === selectedId
          ? { ...order, status: "Paid" }
          : order
      )
    );
  }

  function completeOrder() {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === selectedId
          ? { ...order, status: "Completed" }
          : order
      )
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">R</div>
          <div>
            <h2>GoGo</h2>
            <p>Restaurant System</p>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <div className="nav-item active">
          <span>▦</span> Cashier Dashboard
        </div>
        <div className="nav-item">
          <span>▤</span> Orders
        </div>
        <div className="nav-item">
          <span>◷</span> Transactions
        </div>

        <div className="sidebar-bottom">
          <div className="user-avatar">C</div>
          <div>
            <strong>Cashier</strong>
            <p>POS Operator</p>
          </div>
          <span className="online-dot"></span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / Cashier</p>
            <h1>Cashier Dashboard</h1>
          </div>
          <div className="cashier-badge">
            <span className="online-dot"></span>
            Cashier Station 01
          </div>
        </header>

        <section className="welcome">
          <div>
            <p className="eyebrow">RESTAURANT MANAGEMENT</p>
            <h2>Welcome to the Cashier POS</h2>
            <p>
              Review customer orders, process payments, and manage
              order transactions in one place.
            </p>
          </div>
          <div className="welcome-icon">▣</div>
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
                    className={`order-row ₱{
                      selectedId === order.id ? "selected" : ""
                    }`}
                    onClick={() => setSelectedId(order.id)}
                  >
                    <div className="order-symbol">▤</div>
                    <div className="order-info">
                      <strong>{order.id}</strong>
                      <p>{order.customer}</p>
                      <span
                        className={`status ₱{
                          order.status === "Paid"
                            ? "status-paid"
                            : order.status === "Completed"
                            ? "status-completed"
                            : "status-pending"
                        }`}
                      >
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
                    <span
                      className={`status ₱{
                        selectedOrder.status === "Paid"
                          ? "status-paid"
                          : selectedOrder.status === "Completed"
                          ? "status-completed"
                          : "status-pending"
                      }`}
                    >
                      {selectedOrder.status}
                    </span>
                  </div>

                  <p className="customer-name">
                    Customer: {selectedOrder.customer}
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

                  <div className="total-row">
                    <span>Total Amount</span>
                    <strong>₱{getTotal(selectedOrder).toFixed(2)}</strong>
                  </div>

                  <div className="payment-note">
                    <span>ⓘ</span>
                    <p>
                      Demo mode: payment status changes locally and
                      is not connected to a real payment system.
                    </p>
                  </div>

                  <div className="action-buttons">
                    <button
                      className="pay-button"
                      onClick={markAsPaid}
                      disabled={selectedOrder.status !== "Pending Payment"}
                    >
                      ✓ Mark as Paid
                    </button>

                    <button
                      className="complete-button"
                      onClick={completeOrder}
                      disabled={selectedOrder.status !== "Paid"}
                    >
                      Complete Order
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

        <Menu />

        <footer>
          Restaurant Cashier POS · Student Project Prototype
        </footer>
      </main>
    </div>
  );
}

export default App;
