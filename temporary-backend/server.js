const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;
const DATA_FILE = path.join(__dirname, "orders.json");

app.use(cors());
app.use(express.json());

if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, "[]");
}

function readOrders() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveOrders(orders) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(orders, null, 2));
}

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "GoGo backend is running!" });
});

app.get("/api/orders", (req, res) => {
  res.json(readOrders());
});

app.post("/api/orders", (req, res) => {
  const data = req.body;

  if (!data || !Array.isArray(data.items) || data.items.length === 0) {
    return res.status(400).json({ success: false, message: "Order items are required." });
  }

  const orders = readOrders();
  const orderNumber = data.orderNumber || `GOGO-${Date.now().toString().slice(-6)}`;

  if (orders.some(order => order.orderNumber === orderNumber)) {
    return res.status(409).json({ success: false, message: "Duplicate order number." });
  }

  const newOrder = {
    ...data,
    orderNumber,
    status: data.status || "PENDING",
    createdAt: data.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  orders.push(newOrder);
  saveOrders(orders);

  res.status(201).json({
    success: true,
    message: "Order placed successfully!",
    order: newOrder
  });
});

app.patch("/api/orders/:orderNumber/status", (req, res) => {
  const orders = readOrders();
  const order = orders.find(item => item.orderNumber === req.params.orderNumber);

  if (!order) {
    return res.status(404).json({ success: false, message: "Order not found." });
  }

  if (!req.body.status) {
    return res.status(400).json({ success: false, message: "Status is required." });
  }

  order.status = req.body.status;
  order.updatedAt = new Date().toISOString();

  saveOrders(orders);

  res.json({ success: true, message: "Status updated!", order });
});

app.listen(PORT, () => {
  console.log(`GoGo backend running at http://localhost:${PORT}`);
});
