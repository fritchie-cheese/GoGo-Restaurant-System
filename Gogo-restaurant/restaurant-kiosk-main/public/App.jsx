
import { useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL = "http://localhost:5000/api";

const menu = [
  // RICE MEALS
  {
    id: 1,
    name: "Chicken and Rice (1 Piece)",
    category: "Rice Meals",
    price: 110,
    drinkPrice: 130,
    image: "/menu-images/Chicken%20and%20rice%20with%20drinks.png",
  },
  {
    id: 2,
    name: "Chicken and Rice (2 Pieces)",
    category: "Rice Meals",
    price: 140,
    drinkPrice: 170,
    image: "/menu-images/Chicken%20with%20rice%20_2%20piece.png",
  },
  {
    id: 3,
    name: "Burger Steak and Rice",
    category: "Rice Meals",
    price: 99,
    drinkPrice: 110,
    image: "/menu-images/Burger%20steak%20with%20rice%20.png",
  },
  {
    id: 4,
    name: "Chicken Fillet and Rice",
    category: "Rice Meals",
    price: 99,
    drinkPrice: 110,
    image: "/menu-images/Chicken%20fillet%20with%20rice.png",
  },
  {
    id: 5,
    name: "4pcs Nuggets and Rice",
    category: "Rice Meals",
    price: 99,
    drinkPrice: 110,
    image: "/menu-images/4%20Piece%20nuggets%20with%20rice.png",
  },

  // PASTA & NOODLES
  {
    id: 6,
    name: "Sweet-Style Spaghetti",
    category: "Pasta & Noodles",
    price: 79,
    drinkPrice: 99,
    image: "/menu-images/Sweet%20style%20spaghetti.png",
  },
  {
    id: 7,
    name: "Spaghetti with 1pc Chicken",
    category: "Pasta & Noodles",
    price: 120,
    drinkPrice: 149,
    image: "/menu-images/Spaghetti%20with%20chicken.png",
  },
  {
    id: 8,
    name: "Carbonara",
    category: "Pasta & Noodles",
    price: 79,
    drinkPrice: 99,
    image: "/menu-images/Carbonara.png",
  },

  // WINGS
  {
    id: 9,
    name: "Wings (6pcs)",
    category: "Wings",
    price: 150,
    image: "/menu-images/6%20piece%20wings.png",
    flavors: true,
  },
  {
    id: 10,
    name: "Wings (9pcs)",
    category: "Wings",
    price: 210,
    image: "/menu-images/9%20piece%20wings.png",
    flavors: true,
  },
  {
    id: 11,
    name: "Wings (12pcs)",
    category: "Wings",
    price: 260,
    image: "/menu-images/12%20piece%20wings.png",
    flavors: true,
  },

  // FRIES & BURGERS
  {
    id: 12,
    name: "Regular Fries",
    category: "Fries & Burgers",
    price: 50,
    drinkPrice: 70,
    image: "/menu-images/fries.png",
  },
  {
    id: 13,
    name: "Large Fries",
    category: "Fries & Burgers",
    price: 80,
    drinkPrice: 105,
    image: "/menu-images/fries.png",
  },
  {
    id: 14,
    name: "Double Cheeseburger",
    category: "Fries & Burgers",
    price: 160,
    drinkPrice: 190,
    image: "/menu-images/Double%20cheese%20burger.png",
  },
  {
    id: 15,
    name: "Chicken Burger",
    category: "Fries & Burgers",
    price: 100,
    drinkPrice: 130,
    image: "/menu-images/Chicken%20burger.png",
  },

  // DESSERTS
  {
    id: 16,
    name: "Sundae (12oz)",
    category: "Desserts",
    price: 40,
    image: "/menu-images/Plain%20sundae.png",
  },
  {
    id: 17,
    name: "Chocolate Sundae",
    category: "Desserts",
    price: 50,
    image: "/menu-images/Chocolate%20sundae.png",
  },
  {
    id: 18,
    name: "Strawberry Sundae",
    category: "Desserts",
    price: 50,
    image: "/menu-images/Strawbery%20sundae.png.png",
  },
  {
    id: 19,
    name: "Mango Sundae",
    category: "Desserts",
    price: 50,
    image: "/menu-images/Mango%20sundae.png",
  },
  {
    id: 20,
    name: "Ice Cream Float (12oz)",
    category: "Desserts",
    price: 70,
    image: "/menu-images/ice%20cream%20float.png",
  },
  {
    id: 21,
    name: "Waffle Ice Cream",
    category: "Desserts",
    price: 150,
    image: "/menu-images/Waffle%20ice%20cream.png",
  },
];

// DRINKS
const carbonated = ["Coke", "Coke Zero", "Sprite", "Royal", "Root Beer", "Pepsi"];
const nonCarbonated = ["Iced Tea", "Pineapple Juice", "Lemonade"];

const flavors = ["BBQ", "Buffalo", "Garlic Parmesan", "Honey Garlic", "Teriyaki"];

// Exact image filenames from public/menu-images
const drinkImages = {
  Coke: "/menu-images/Coke.png",
  "Coke Zero": "/menu-images/Coke%20zero.png",
  Sprite: "/menu-images/Sprite.png",
  Royal: "/menu-images/Royal.png",
  "Root Beer": "/menu-images/Root%20beer.png",
  Pepsi: "/menu-images/Pepsi.png",
  "Iced Tea": "/menu-images/Iced%20tea.png",
  "Pineapple Juice": "/menu-images/Pineapple%20juice.png",
  Lemonade: "/menu-images/Lemonade.png",
};

const soloDrinks = [
  ...carbonated.map((name) => ({
    id: `soda-${name}`,
    name,
    category: "Solo Drinks",
    image: drinkImages[name],
    drinkType: "Carbonated",
    sizes: [
      { label: "Regular (12oz)", price: 30 },
      { label: "Medium (16oz)", price: 40 },
      { label: "Large (22oz)", price: 45 },
    ],
  })),

  ...nonCarbonated.map((name) => ({
    id: `juice-${name}`,
    name,
    category: "Solo Drinks",
    image: drinkImages[name],
    drinkType: "Non-carbonated",
    sizes: [
      { label: "Regular (12oz)", price: 25 },
      { label: "Medium (16oz)", price: 35 },
    ],
  })),
];

const categories = [
  "All",
  "Rice Meals",
  "Pasta & Noodles",
  "Wings",
  "Fries & Burgers",
  "Desserts",
  "Solo Drinks",
];

const peso = (amount) =>
  `₱${Number(amount || 0).toLocaleString("en-PH", {
    maximumFractionDigits: 2,
  })}`;

async function fetchOrders() {
  const response = await fetch(`${API_BASE_URL}/orders`);

  if (!response.ok) {
    throw new Error("Could not retrieve orders from GoGo backend.");
  }

  const data = await response.json();
  return data.orders || [];
}

function statusClass(status) {
  return `status-pill status-${(status || "PENDING").toLowerCase()}`;
}

const ORDER_STATUSES = [
  { key: "PENDING", label: "Pending" },
  { key: "PAID", label: "Paid" },
  { key: "PREPARING", label: "Preparing" },
  { key: "READY", label: "Ready" },
  { key: "COMPLETED", label: "Completed" },
];

function CustomerOrderPanel({ orders = [], compact = false }) {
  const sortedOrders = [...orders].sort(
    (a, b) =>
      new Date(b.createdAt || 0).getTime() -
      new Date(a.createdAt || 0).getTime()
  );

  const groupedOrders = ORDER_STATUSES.map((status) => ({
    ...status,
    orders: sortedOrders.filter(
      (order) => (order.status || "PENDING") === status.key
    ),
  }));

  if (compact) {
    return (
      <section className="customer-order-panel" aria-label="Live order status">
        <div className="customer-order-panel-heading">
          <strong>Live Order Status</strong>
          <span>Updates every 3 seconds</span>
        </div>

        <div className="customer-order-compact-grid">
          {groupedOrders.map((group) => (
            <div className="customer-order-compact-status" key={group.key}>
              <span className={statusClass(group.key)}>{group.label}</span>
              <strong>{group.orders.length}</strong>
              <small>
                {group.orders.length
                  ? group.orders
                      .slice(0, 2)
                      .map((order) => order.orderNumber)
                      .join(" · ")
                  : "No orders"}
              </small>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="customer-order-board" aria-label="All order statuses">
      {groupedOrders.map((group) => (
        <div className="customer-order-column" key={group.key}>
          <div className="customer-order-column-heading">
            <span className={statusClass(group.key)}>{group.label}</span>
            <strong>{group.orders.length}</strong>
          </div>

          <div className="customer-order-column-list">
            {group.orders.length ? (
              group.orders.map((order) => (
                <article className="customer-order-board-card" key={order.orderNumber}>
                  <strong>{order.orderNumber}</strong>
                  <span>{order.orderType || "—"}</span>
                  <small>{order.createdAt || "—"}</small>
                </article>
              ))
            ) : (
              <p className="customer-order-column-empty">No orders</p>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}

function App() {
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [optionsFor, setOptionsFor] = useState(null);
  const [editCartId, setEditCartId] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderType, setOrderType] = useState("Dine-in");
  const [orderConfirmation, setOrderConfirmation] = useState(null);
  const [orders, setOrders] = useState([]);
  const [backendConnected, setBackendConnected] = useState(false);
  const [cashReceivedByOrder, setCashReceivedByOrder] = useState({});

  const requestedScreen =
    new URLSearchParams(window.location.search).get("screen") || "kiosk";

  const screenMode = ["payment", "cashier", "kitchen"].includes(requestedScreen)
    ? requestedScreen
    : "kiosk";

  const allItems = [...menu, ...soloDrinks];

  // Automatically retrieve updated orders from the backend every 3 seconds.
  useEffect(() => {
    let active = true;

    async function syncOrders() {
      try {
        const latestOrders = await fetchOrders();

        if (active) {
          setOrders(latestOrders);
          setBackendConnected(true);

          setOrderConfirmation((current) =>
            current
              ? latestOrders.find(
                  (order) => order.orderNumber === current.orderNumber
                ) || current
              : current
          );
        }
      } catch (error) {
        console.error("GoGo backend connection error:", error);

        if (active) {
          setBackendConnected(false);
        }
      }
    }

    syncOrders();

    const interval = setInterval(syncOrders, 3000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const visibleItems = allItems.filter((item) => {
    const matchesCategory = category === "All" || item.category === category;

    return (
      matchesCategory &&
      item.name.toLowerCase().includes(search.toLowerCase())
    );
  });

  function addToCart(item, options = {}) {
    let unitPrice = item.price;

    if (item.sizes) {
      const selectedSize = item.sizes.find(
        (size) => size.label === options.size
      );

      unitPrice = selectedSize?.price ?? item.sizes[0].price;
    } else if (options.withDrink) {
      unitPrice = item.drinkPrice;

      if (options.drinkType === "Carbonated") {
        if (options.drinkSize === "Medium (16oz)") unitPrice += 20;
        if (options.drinkSize === "Large (22oz)") unitPrice += 30;
      } else if (
        options.drinkType === "Non-carbonated" &&
        options.drinkSize === "Medium (16oz)"
      ) {
        unitPrice += 20;
      }
    }

    const cartItem = {
      ...item,
      cartId: editCartId || `${item.id}-${Date.now()}-${Math.random()}`,
      unitPrice,
      quantity: 1,
      ...options,
    };

    if (editCartId) {
      setCart((current) =>
        current.map((existing) =>
          existing.cartId === editCartId
            ? {
                ...cartItem,
                cartId: existing.cartId,
                quantity: existing.quantity,
              }
            : existing
        )
      );
    } else {
      setCart((current) => [...current, cartItem]);
    }

    setOptionsFor(null);
    setEditCartId(null);
  }

  function editCartItem(item) {
    const menuItem = allItems.find((menuItem) => menuItem.id === item.id);

    if (!menuItem) return;

    setEditCartId(item.cartId);
    setOptionsFor(menuItem);
  }

  function closeCustomizeModal() {
    setOptionsFor(null);
    setEditCartId(null);
  }

  function changeQuantity(cartId, amount) {
    setCart((current) =>
      current
        .map((item) =>
          item.cartId === cartId
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  const total = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const editingCartItem = editCartId
    ? cart.find((item) => item.cartId === editCartId)
    : null;

  function placeOrder() {
    if (cart.length > 0) {
      setShowCheckout(true);
    }
  }

  // Send a new order to the backend.
  async function confirmOrder() {
    if (cart.length === 0) return;

    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: cart.map((item) => ({ ...item })),
          total,
          orderType,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not place your order.");
      }

      const newOrder = data.order;

      setOrders((current) => [newOrder, ...current]);
      setOrderConfirmation(newOrder);
      setCart([]);
      setShowCheckout(false);
    } catch (error) {
      console.error("Place order error:", error);
      alert(
        "Could not place your order. Please check if the GoGo backend is running."
      );
    }
  }

  // Send kitchen status changes to the backend.
  async function updateOrderStatus(orderNumber, nextStatus) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/orders/${encodeURIComponent(orderNumber)}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: nextStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not update order status.");
      }

      const updatedOrder = data.order;

      setOrders((current) =>
        current.map((order) =>
          order.orderNumber === orderNumber ? updatedOrder : order
        )
      );

      setOrderConfirmation((current) =>
        current?.orderNumber === orderNumber ? updatedOrder : current
      );
    } catch (error) {
      console.error("Update order status error:", error);
      alert(error.message || "Could not update the order status.");
    }
  }

  // Send cash payment details and PAID status to the backend.
  async function recordCashPayment(order) {
    const cashReceived = Number(
      cashReceivedByOrder[order.orderNumber] || 0
    );

    if (!Number.isFinite(cashReceived) || cashReceived < order.total) {
      return;
    }

    const change =
      Math.round((cashReceived - order.total) * 100) / 100;

    try {
      const response = await fetch(
        `${API_BASE_URL}/orders/${encodeURIComponent(order.orderNumber)}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: "PAID",
            paymentMethod: "Cash",
            cashReceived,
            change,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not confirm payment.");
      }

      const updatedOrder = data.order;

      setOrders((current) =>
        current.map((savedOrder) =>
          savedOrder.orderNumber === order.orderNumber
            ? updatedOrder
            : savedOrder
        )
      );

      setOrderConfirmation((current) =>
        current?.orderNumber === order.orderNumber
          ? updatedOrder
          : current
      );

      setCashReceivedByOrder((current) => {
        const next = { ...current };
        delete next[order.orderNumber];
        return next;
      });
    } catch (error) {
      console.error("Cash payment error:", error);
      alert(error.message || "Could not confirm cash payment.");
    }
  }

  function startNewOrder() {
    setOrderConfirmation(null);
    setCategory("All");
    setSearch("");
    setOrderType("Dine-in");
  }

  function itemDescription(item) {
    return `${item.quantity} × ${item.name}${
      item.size ? ` (${item.size})` : ""
    }${item.flavor ? ` — ${item.flavor}` : ""}${
      item.withDrink
        ? ` + ${item.drinkName} (${item.drinkSize})`
        : ""
    }`;
  }

  function renderOrderCard(order, actions = null) {
    return (
      <article className="workflow-order-card" key={order.orderNumber}>
        <div className="workflow-order-head">
          <div>
            <p className="workflow-order-label">ORDER NUMBER</p>
            <h3>{order.orderNumber}</h3>
            <small>
              {order.createdAt} · {order.orderType}
            </small>
          </div>

          <span className={statusClass(order.status)}>{order.status}</span>
        </div>

        <div className="workflow-order-items">
          {order.items.map((item, index) => (
            <div
              className="workflow-item"
              key={item.cartId || `${order.orderNumber}-${index}`}
            >
              <span>{itemDescription(item)}</span>
              <strong>{peso(item.unitPrice * item.quantity)}</strong>
            </div>
          ))}
        </div>

        <div className="workflow-order-total">
          <span>Total</span>
          <strong>{peso(order.total)}</strong>
        </div>

        {order.status !== "PENDING" &&
          order.cashReceived !== undefined && (
            <div className="workflow-payment-receipt">
              <div>
                <span>Payment</span>
                <strong>{order.paymentMethod || "Cash"}</strong>
              </div>

              <div>
                <span>Cash received</span>
                <strong>{peso(order.cashReceived)}</strong>
              </div>

              <div>
                <span>Change</span>
                <strong>{peso(order.change || 0)}</strong>
              </div>

              <small>Paid at: {order.paidAt || "—"}</small>
            </div>
          )}

        {actions && (
          <div className="workflow-order-actions">{actions}</div>
        )}
      </article>
    );
  }

  // Staff screens and Customer Order Status TV.
  if (screenMode !== "kiosk") {
    const pendingOrders = orders.filter(
      (order) => order.status === "PENDING"
    );

    const paidOrders = orders.filter(
      (order) => order.status === "PAID"
    );

    const preparingOrders = orders.filter(
      (order) => order.status === "PREPARING"
    );

    const readyOrders = orders.filter(
      (order) => order.status === "READY"
    );

    const completedOrders = orders.filter(
      (order) => order.status === "COMPLETED"
    );

    const screenConfig = {
      payment: {
        eyebrow: "CUSTOMER DISPLAY",
        title: "Please Pay at the Cashier",
        subtitle: "Orders awaiting payment appear here.",
      },

      cashier: {
        eyebrow: "CASHIER STATION",
        title: "Payment Queue",
        subtitle:
          "Accept payment at the counter, then mark the order as PAID.",
      },

      kitchen: {
        eyebrow: "KITCHEN DISPLAY",
        title: "Kitchen Order Queue",
        subtitle: "Only paid orders are released to the kitchen.",
      },
    };

    const config = screenConfig[screenMode] || screenConfig.payment;

    return (
      <div className={`app workflow-screen workflow-${screenMode}`}>
        <header className="topbar workflow-topbar">
          <a className="brand" href="/" aria-label="GoGo kiosk">
            <img
              src="/gogo-logo.png"
              alt="GoGo Restaurant"
              className="brand-logo"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />

            <span>
              <strong>GoGo</strong>
              <small>Good food. Good mood.</small>
            </span>
          </a>

          <nav className="workflow-nav" aria-label="Staff screens">
            <a
              href="/?screen=payment"
              className={screenMode === "payment" ? "active" : ""}
            >
              Payment TV
            </a>

            <a
              href="/?screen=cashier"
              className={screenMode === "cashier" ? "active" : ""}
            >
              Cashier
            </a>

            <a
              href="/?screen=kitchen"
              className={screenMode === "kitchen" ? "active" : ""}
            >
              Kitchen
            </a>

            <a href="/">Kiosk</a>
          </nav>
        </header>

        <main className="workflow-main">
          <div className="workflow-page-intro">
            <p className="eyebrow">{config.eyebrow}</p>
            <h1>{config.title}</h1>
            <p>{config.subtitle}</p>

            <small>
              Backend: {backendConnected ? "Connected" : "Not connected"}
            </small>
          </div>

          <CustomerOrderPanel orders={orders} />

          {screenMode === "payment" && (
            <>
              <div className="workflow-stat-row">
                <div className="workflow-stat">
                  <span>Awaiting payment</span>
                  <strong>{pendingOrders.length}</strong>
                </div>

                <div className="workflow-stat">
                  <span>Pay at the cashier</span>
                  <strong>₱</strong>
                </div>
              </div>

              {pendingOrders.length ? (
                <div className="workflow-order-grid">
                  {pendingOrders.map((order) => renderOrderCard(order))}
                </div>
              ) : (
                <div className="workflow-empty">
                  <span>✓</span>
                  <h2>No pending payments</h2>
                  <p>
                    New orders will appear here after customers place them.
                  </p>
                </div>
              )}
            </>
          )}

          {screenMode === "cashier" && (
            <>
              <div className="workflow-section-title">
                <h2>Awaiting Payment</h2>
                <span>{pendingOrders.length} orders</span>
              </div>

              {pendingOrders.length ? (
                <div className="workflow-order-grid">
                  {pendingOrders.map((order) => {
                    const cashReceived = Number(
                      cashReceivedByOrder[order.orderNumber] || 0
                    );

                    const change =
                      Math.round((cashReceived - order.total) * 100) / 100;

                    const validPayment = cashReceived >= order.total;

                    return renderOrderCard(
                      order,
                      <div className="cashier-payment-box">
                        <label
                          className="form-label"
                          htmlFor={`cash-${order.orderNumber}`}
                        >
                          Cash received from customer (₱)
                        </label>

                        <input
                          id={`cash-${order.orderNumber}`}
                          className="cash-received-input"
                          type="number"
                          min="0"
                          step="0.01"
                          inputMode="decimal"
                          placeholder={`Enter at least ${order.total}`}
                          value={
                            cashReceivedByOrder[order.orderNumber] ?? ""
                          }
                          onChange={(event) =>
                            setCashReceivedByOrder((current) => ({
                              ...current,
                              [order.orderNumber]: event.target.value,
                            }))
                          }
                        />

                        <div
                          className="cashier-quick-cash"
                          aria-label="Quick cash amount"
                        >
                          {[50, 100, 200, 500, 1000].map((amount) => (
                            <button
                              key={amount}
                              type="button"
                              onClick={() =>
                                setCashReceivedByOrder((current) => ({
                                  ...current,
                                  [order.orderNumber]: String(amount),
                                }))
                              }
                            >
                              ₱{amount}
                            </button>
                          ))}
                        </div>

                        <div className="cashier-calculation">
                          <span>Total due</span>
                          <strong>{peso(order.total)}</strong>
                        </div>

                        <div className="cashier-calculation change-line">
                          <span>Change to return</span>
                          <strong>
                            {validPayment ? peso(change) : peso(0)}
                          </strong>
                        </div>

                        {cashReceived > 0 && !validPayment && (
                          <p className="cashier-error">
                            Not enough cash. Need{" "}
                            {peso(order.total - cashReceived)} more.
                          </p>
                        )}

                        <button
                          className="workflow-action green"
                          type="button"
                          disabled={!validPayment}
                          onClick={() => recordCashPayment(order)}
                        >
                          ✓ Confirm Cash & Mark PAID
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="workflow-empty">
                  <span>✓</span>
                  <h2>Payment queue is clear</h2>
                  <p>New pending orders will appear here.</p>
                </div>
              )}

              <div className="workflow-section-title">
                <h2>Recently Paid</h2>
                <span>{paidOrders.length} orders</span>
              </div>

              {paidOrders.length ? (
                <div className="workflow-order-grid">
                  {paidOrders.map((order) => renderOrderCard(order))}
                </div>
              ) : (
                <p className="workflow-muted">No orders marked paid yet.</p>
              )}
            </>
          )}

          {screenMode === "kitchen" && (
            <>
              <div className="workflow-stat-row">
                <div className="workflow-stat">
                  <span>Paid · waiting</span>
                  <strong>{paidOrders.length}</strong>
                </div>

                <div className="workflow-stat">
                  <span>Preparing</span>
                  <strong>{preparingOrders.length}</strong>
                </div>

                <div className="workflow-stat">
                  <span>Ready for pickup</span>
                  <strong>{readyOrders.length}</strong>
                </div>
              </div>

              <div className="workflow-section-title">
                <h2>New Paid Orders</h2>
                <span>{paidOrders.length} orders</span>
              </div>

              {paidOrders.length ? (
                <div className="workflow-order-grid">
                  {paidOrders.map((order) =>
                    renderOrderCard(
                      order,
                      <button
                        className="workflow-action orange"
                        type="button"
                        onClick={() =>
                          updateOrderStatus(order.orderNumber, "PREPARING")
                        }
                      >
                        Start Preparing
                      </button>
                    )
                  )}
                </div>
              ) : (
                <p className="workflow-muted">
                  No paid orders waiting for preparation.
                </p>
              )}

              <div className="workflow-section-title">
                <h2>Preparing</h2>
                <span>{preparingOrders.length} orders</span>
              </div>

              {preparingOrders.length ? (
                <div className="workflow-order-grid">
                  {preparingOrders.map((order) =>
                    renderOrderCard(
                      order,
                      <button
                        className="workflow-action green"
                        type="button"
                        onClick={() =>
                          updateOrderStatus(order.orderNumber, "READY")
                        }
                      >
                        Mark READY
                      </button>
                    )
                  )}
                </div>
              ) : (
                <p className="workflow-muted">
                  No orders currently being prepared.
                </p>
              )}

              <div className="workflow-section-title">
                <h2>Ready for Pickup</h2>
                <span>{readyOrders.length} orders</span>
              </div>

              {readyOrders.length ? (
                <div className="workflow-order-grid">
                  {readyOrders.map((order) =>
                    renderOrderCard(
                      order,
                      <button
                        className="workflow-action red"
                        type="button"
                        onClick={() =>
                          updateOrderStatus(order.orderNumber, "COMPLETED")
                        }
                      >
                        ✓ Mark Picked Up · COMPLETED
                      </button>
                    )
                  )}
                </div>
              ) : (
                <p className="workflow-muted">
                  No orders waiting for pickup.
                </p>
              )}

              <div className="workflow-section-title">
                <h2>Completed</h2>
                <span>{completedOrders.length} orders</span>
              </div>

              {completedOrders.length ? (
                <div className="workflow-order-grid">
                  {completedOrders
                    .slice(0, 8)
                    .map((order) => renderOrderCard(order))}
                </div>
              ) : (
                <p className="workflow-muted">
                  Completed orders will appear here.
                </p>
              )}
            </>
          )}

          <p className="workflow-footnote">
            Orders are retrieved from the GoGo backend. Updates are refreshed
            automatically every 3 seconds.
          </p>
        </main>
      </div>
    );
  }

  // Customer kiosk screen.
  return (
    <div className="app">
      <header className="topbar">
        <a
          className="brand"
          href="#"
          onClick={(event) => event.preventDefault()}
          aria-label="GoGo Restaurant home"
        >
          <img
            src="/gogo-logo.png"
            alt="GoGo Restaurant"
            className="brand-logo"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />

          <span>
            <strong>GoGo</strong>
            <small>Good food. Good mood.</small>
          </span>
        </a>

        <div className="header-right">
          <span>Welcome! Please select your order.</span>
          <span className="cart-badge">🛒 {itemCount} items</span>
          <a className="staff-link" href="/?screen=payment">
            Staff screens ↗
          </a>
        </div>
      </header>

      <CustomerOrderPanel orders={orders} />

      {orderConfirmation ? (
        <main className="confirmation">
          <div className="confirmation-icon">✓</div>
          <p className="eyebrow">ORDER PLACED</p>

          <h1>
            {orderConfirmation.status === "PAID"
              ? "Payment received — here is your receipt"
              : "Your order is pending payment"}
          </h1>

          <p>
            {orderConfirmation.status === "PAID"
              ? "Your payment is confirmed. Keep this receipt and wait for your order to be prepared."
              : "Please proceed to the cashier and pay for your order. Your order will be sent to the kitchen after the cashier marks it as PAID."}
          </p>

          <div className="order-number">
            Order Number: <strong>{orderConfirmation.orderNumber}</strong>
          </div>

          <div className="status-banner">
            <span className={statusClass(orderConfirmation.status)}>
              {orderConfirmation.status || "PENDING"}
            </span>
            <p>Show this order number to the cashier.</p>
          </div>

          <div
            className={`confirmation-summary ${
              orderConfirmation.status === "PAID" ? "printable-receipt" : ""
            }`}
          >
            {orderConfirmation.status === "PAID" && (
              <div className="receipt-branding">
                <strong>GoGo Restaurant</strong>
                <span>CUSTOMER PAYMENT RECEIPT</span>
                <small>Order: {orderConfirmation.orderNumber}</small>
              </div>
            )}

            {orderConfirmation.items.map((item, index) => (
              <div
                key={item.cartId || `${orderConfirmation.orderNumber}-${index}`}
              >
                <span>{itemDescription(item)}</span>
                <strong>{peso(item.unitPrice * item.quantity)}</strong>
              </div>
            ))}

            <div>
              <span>Order type</span>
              <strong>{orderConfirmation.orderType}</strong>
            </div>

            <div className="checkout-summary-total">
              <span>Total</span>
              <strong>{peso(orderConfirmation.total)}</strong>
            </div>

            {orderConfirmation.status === "PAID" && (
              <>
                <div className="receipt-paid-row">
                  <span>Payment method</span>
                  <strong>{orderConfirmation.paymentMethod || "Cash"}</strong>
                </div>

                <div className="receipt-paid-row">
                  <span>Cash received</span>
                  <strong>{peso(orderConfirmation.cashReceived || 0)}</strong>
                </div>

                <div className="receipt-paid-row receipt-change">
                  <span>Change</span>
                  <strong>{peso(orderConfirmation.change || 0)}</strong>
                </div>

                <div className="receipt-paid-row">
                  <span>Paid at</span>
                  <strong>{orderConfirmation.paidAt || "—"}</strong>
                </div>

                <p className="receipt-thank-you">
                  ✓ PAYMENT RECEIPT · THANK YOU FOR ORDERING!
                </p>
              </>
            )}
          </div>

          <p className="checkout-note no-print">
            {orderConfirmation.status === "PAID"
              ? "Keep this receipt and show your order number when picking up your food."
              : "This is your order summary. Pay at the cashier to receive your payment receipt and change."}
          </p>

          {orderConfirmation.status === "PAID" && (
            <>
              <button
                type="button"
                className="print-receipt-button no-print"
                onClick={() => window.print()}
              >
                🖨 Print Receipt / Save as PDF
              </button>

              <p className="receipt-legal-note no-print">
                Demo payment receipt only — not a BIR-registered official
                invoice or receipt.
              </p>
            </>
          )}

          <button
            type="button"
            className="new-order-button no-print"
            onClick={startNewOrder}
          >
            Start New Order →
          </button>
        </main>
      ) : (
        <main className="layout">
          <section className="menu-section">
            <div className="intro">
              <p className="eyebrow">YOUR FAVORITES, FRESHLY SERVED</p>
              <h1>What would you like today?</h1>
              <p>Choose your favorites and add them to your order.</p>
            </div>

            <input
              className="search"
              placeholder="🔍  Search food or drinks..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search food or drinks"
            />

            <nav className="categories" aria-label="Menu categories">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={category === item ? "category active" : "category"}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </nav>

            <div className="section-heading">
              <h2>{category === "All" ? "Our Menu" : category}</h2>
              <span>{visibleItems.length} items</span>
            </div>

            <div className="food-grid">
              {visibleItems.map((item) => (
                <article className="food-card" key={item.id}>
                  <div className="food-image">
                    {typeof item.image === "string" &&
                    item.image.startsWith("/") ? (
                      <img
                        src={`${item.image}?v=4`}
                        alt={item.name}
                        onError={(event) => {
                          console.error("Menu image failed to load:", item.image);
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      item.image
                    )}
                  </div>

                  <div className="food-details">
                    <h3>{item.name}</h3>
                    <p className="food-category">{item.category}</p>

                    {item.sizes ? (
                      <p className="price">
                        {peso(item.sizes[0].price)} <small>starting at</small>
                      </p>
                    ) : (
                      <p className="price">
                        {peso(item.price)}
                        {item.drinkPrice && (
                          <small> · with drink {peso(item.drinkPrice)}</small>
                        )}
                      </p>
                    )}

                    <button
                      type="button"
                      className="add-button"
                      onClick={() => setOptionsFor(item)}
                    >
                      + Add to Order
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {visibleItems.length === 0 && (
              <p className="empty-message">No menu items found.</p>
            )}
          </section>

          <aside className="order-panel">
            <div className="order-title">
              <div>
                <p className="eyebrow">YOUR SELECTION</p>
                <h2>Your Order</h2>
              </div>

              <span className="order-count">{itemCount}</span>
            </div>

            {cart.length === 0 ? (
              <div className="empty-cart">
                <span>🛒</span>
                <h3>Your cart is empty</h3>
                <p>Add something delicious from the menu!</p>
              </div>
            ) : (
              <div className="cart-items">
                {cart.map((item) => (
                  <div className="cart-item" key={item.cartId}>
                    <div className="cart-item-icon">
                      {typeof item.image === "string" &&
                      item.image.startsWith("/") ? (
                        <img
                          src={`${item.image}?v=4`}
                          alt={item.name}
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        item.image
                      )}
                    </div>

                    <div className="cart-item-info">
                      <strong>{item.name}</strong>

                      {item.withDrink && (
                        <small>
                          With {item.drinkType} drink: {item.drinkName}
                          {item.drinkSize ? ` (${item.drinkSize})` : ""}
                        </small>
                      )}

                      {item.flavor && <small>Flavor: {item.flavor}</small>}

                      {item.size && <small>{item.size}</small>}

                      <span>{peso(item.unitPrice * item.quantity)}</span>

                      <div className="quantity">
                        <button
                          type="button"
                          aria-label={`Remove one ${item.name}`}
                          onClick={() => changeQuantity(item.cartId, -1)}
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          aria-label={`Add one ${item.name}`}
                          onClick={() => changeQuantity(item.cartId, 1)}
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="edit-cart-button"
                        onClick={() => editCartItem(item)}
                      >
                        ✎ Edit item
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="bill">
              <div>
                <span>Subtotal</span>
                <strong>{peso(total)}</strong>
              </div>

              <div className="total">
                <span>Total</span>
                <strong>{peso(total)}</strong>
              </div>

              <button
                type="button"
                className="checkout"
                disabled={cart.length === 0}
                onClick={placeOrder}
              >
                <span>Review Order</span>
                <span aria-hidden="true">→</span>
              </button>

              <p className="checkout-note">
                Review your items and total before placing your order.
              </p>
            </div>
          </aside>
        </main>
      )}

      {optionsFor && !orderConfirmation && (
        <div className="modal-backdrop" onClick={closeCustomizeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="customize-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="close-modal"
              aria-label="Close customization"
              onClick={closeCustomizeModal}
            >
              ×
            </button>

            <p className="eyebrow">
              {editingCartItem ? "EDIT YOUR ORDER" : "CUSTOMIZE YOUR ORDER"}
            </p>

            <h2 id="customize-title">{optionsFor.name}</h2>

            <p className="modal-price">
              {optionsFor.sizes
                ? `From ${peso(optionsFor.sizes[0].price)}`
                : peso(optionsFor.price)}
            </p>

            <form
              onSubmit={(event) => {
                event.preventDefault();

                const data = new FormData(event.currentTarget);
                const options = {};

                if (optionsFor.sizes) {
                  options.size = data.get("size");
                } else {
                  if (
                    optionsFor.drinkPrice &&
                    data.get("mealOption") === "withDrink"
                  ) {
                    options.withDrink = true;
                    options.drinkType = data.get("drinkType");
                    options.drinkName = data.get("drinkName");
                    options.drinkSize = data.get("drinkSize");
                  }

                  if (optionsFor.flavors) {
                    options.flavor = data.get("flavor");
                  }
                }

                addToCart(optionsFor, options);
              }}
            >
              {optionsFor.sizes ? (
                <>
                  <label className="form-label">Choose size</label>

                  {optionsFor.sizes.map((size, index) => (
                    <label className="option-row" key={size.label}>
                      <input
                        type="radio"
                        name="size"
                        value={size.label}
                        defaultChecked={
                          editingCartItem
                            ? editingCartItem.size === size.label
                            : index === 0
                        }
                        required
                      />

                      <span>{size.label}</span>
                      <strong>{peso(size.price)}</strong>
                    </label>
                  ))}
                </>
              ) : (
                <>
                  {optionsFor.drinkPrice && (
                    <>
                      <label className="form-label" htmlFor="meal-ala-carte">
                        Meal option
                      </label>

                      <label className="option-row">
                        <input
                          id="meal-ala-carte"
                          type="radio"
                          name="mealOption"
                          value="alaCarte"
                          defaultChecked={
                            !editingCartItem || !editingCartItem.withDrink
                          }
                        />

                        <span>Ala carte</span>
                        <strong>{peso(optionsFor.price)}</strong>
                      </label>

                      <label className="option-row">
                        <input
                          type="radio"
                          name="mealOption"
                          value="withDrink"
                          defaultChecked={Boolean(editingCartItem?.withDrink)}
                        />

                        <span>With drink</span>
                        <strong>{peso(optionsFor.drinkPrice)} base</strong>
                      </label>

                      <label className="form-label" htmlFor="drinkType">
                        Drink type (for meals with drink)
                      </label>

                      <select
                        id="drinkType"
                        name="drinkType"
                        defaultValue={
                          editingCartItem?.drinkType || "Carbonated"
                        }
                      >
                        <option value="Carbonated">Carbonated</option>
                        <option value="Non-carbonated">Non-carbonated</option>
                      </select>

                      <label className="form-label" htmlFor="drinkName">
                        Choose drink
                      </label>

                      <select
                        id="drinkName"
                        name="drinkName"
                        defaultValue={
                          editingCartItem?.drinkName || carbonated[0]
                        }
                      >
                        <optgroup label="Carbonated">
                          {carbonated.map((drink) => (
                            <option key={drink} value={drink}>
                              {drink}
                            </option>
                          ))}
                        </optgroup>

                        <optgroup label="Non-carbonated">
                          {nonCarbonated.map((drink) => (
                            <option key={drink} value={drink}>
                              {drink}
                            </option>
                          ))}
                        </optgroup>
                      </select>

                      <label className="form-label" htmlFor="drinkSize">
                        Drink size
                      </label>

                      <select
                        id="drinkSize"
                        name="drinkSize"
                        defaultValue={
                          editingCartItem?.drinkSize || "Regular (12oz)"
                        }
                      >
                        <option>Regular (12oz)</option>
                        <option>Medium (16oz)</option>
                        <option>Large (22oz)</option>
                      </select>

                      <p className="hint">
                        Meal drink upgrades: carbonated medium +₱20 / large
                        +₱30; non-carbonated medium +₱20.
                      </p>
                    </>
                  )}

                  {optionsFor.flavors && (
                    <>
                      <label className="form-label" htmlFor="flavor">
                        Choose wing flavor
                      </label>

                      <select
                        id="flavor"
                        name="flavor"
                        required
                        defaultValue={editingCartItem?.flavor || flavors[0]}
                      >
                        {flavors.map((flavor) => (
                          <option key={flavor} value={flavor}>
                            {flavor}
                          </option>
                        ))}
                      </select>
                    </>
                  )}
                </>
              )}

              <button className="checkout modal-submit" type="submit">
                {editingCartItem ? "Save Changes" : "Add to Order"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showCheckout && !orderConfirmation && (
        <div
          className="modal-backdrop"
          onClick={() => setShowCheckout(false)}
        >
          <div
            className="modal checkout-modal review-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="close-modal"
              aria-label="Close order review"
              onClick={() => setShowCheckout(false)}
            >
              ×
            </button>

            <p className="eyebrow">PLEASE REVIEW</p>
            <h2 id="checkout-title">Order Summary</h2>

            <p className="review-intro">
              Check your selected items, quantities, and total before placing
              your order.
            </p>

            <div className="confirmation-summary">
              {cart.map((item) => (
                <div key={item.cartId}>
                  <span>{itemDescription(item)}</span>
                  <strong>{peso(item.unitPrice * item.quantity)}</strong>
                </div>
              ))}

              <div>
                <span>Order type</span>
                <strong>{orderType}</strong>
              </div>

              <div className="checkout-summary-total">
                <span>Total to pay at cashier</span>
                <strong>{peso(total)}</strong>
              </div>
            </div>

            <label className="form-label">Order Type</label>

            <div className="checkout-options">
              {["Dine-in", "Takeout"].map((type) => (
                <button
                  type="button"
                  key={type}
                  className={
                    orderType === type
                      ? "checkout-option active"
                      : "checkout-option"
                  }
                  aria-pressed={orderType === type}
                  onClick={() => setOrderType(type)}
                >
                  {type}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="checkout confirm-order-button"
              onClick={confirmOrder}
              disabled={cart.length === 0}
            >
              <span>Place Order · PENDING</span>
              <span>{peso(total)}</span>
            </button>

            <p className="checkout-note">
              After placing your order, pay at the cashier. The kitchen
              receives it only after payment is marked PAID.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
