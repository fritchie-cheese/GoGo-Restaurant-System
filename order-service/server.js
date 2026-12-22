
const express = require("express");
const jwt = require("jsonwebtoken");

const app = express();

// CORS — Allow local frontend development
app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (["http://localhost:5173", "http://localhost:5174"].includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
        res.setHeader(
            "Access-Control-Allow-Methods",
            "GET, POST, PATCH, OPTIONS"
        );
        res.setHeader(
            "Access-Control-Allow-Headers",
            "Authorization, Content-Type, Accept"
        );
        res.setHeader("Access-Control-Max-Age", "86400");
    }
    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }
    next();
});
const PORT = 3002;
const ERP_BASE_URL = "http://erpnext-proxy:3000";

app.use(express.json({ limit: "20kb" }));

const ALLOWED_ROLES = [
    "GoGo Cashier",
    "GoGo Kitchen Staff",
    "GoGo Admin"
];

function authenticate(req, res, next) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Authentication required." });
    }

    try {
        req.user = jwt.verify(
            header.slice(7),
            process.env.JWT_SECRET
        );

        const roles = Array.isArray(req.user.roles)
            ? req.user.roles
            : [req.user.role];

        req.user.roles = roles.filter(role =>
            ALLOWED_ROLES.includes(role)
        );

        if (req.user.roles.length === 0) {
            return res.status(403).json({ error: "Access denied." });
        }

        next();
    } catch {
        return res.status(401).json({ error: "Invalid or expired token." });
    }
}

function allowRoles(...allowed) {
    return (req, res, next) => {
        if (!req.user.roles.some(role => allowed.includes(role))) {
            return res.status(403).json({ error: "Insufficient permissions." });
        }
        next();
    };
}

async function readERPResponse(response) {
    const text = await response.text();

    try {
        return JSON.parse(text);
    } catch {
        return { message: text };
    }
}

// HEALTH CHECK
app.get("/health", (req, res) => {
    res.json({
        service: "geek-resto-order-service",
        status: "ok"
    });
});

// MENU API - Public menu retrieval
app.get("/menu", async (req, res) => {
    try {
        const itemParams = new URLSearchParams({
            fields: JSON.stringify([
                "item_code",
                "item_name",
                "description",
                "image",
                "stock_uom"
            ]),
            filters: JSON.stringify([
                ["Item", "disabled", "=", 0],
                ["Item", "is_sales_item", "=", 1],
                ["Item", "has_variants", "=", 0]
            ]),
            limit_page_length: "200",
            order_by: "item_name asc"
        });
        const priceParams = new URLSearchParams({
            fields: JSON.stringify([
                "item_code",
                "price_list_rate",
                "currency"
            ]),
            filters: JSON.stringify([
                ["Item Price", "price_list", "=", "Standard Selling"]
            ]),
            limit_page_length: "1000"
        });
        const [itemResponse, priceResponse] = await Promise.all([
            fetch(`${ERP_BASE_URL}/api/resource/Item?${itemParams}`),
            fetch(`${ERP_BASE_URL}/api/resource/Item Price?${priceParams}`)
        ]);
        const [itemResult, priceResult] = await Promise.all([
            readERPResponse(itemResponse),
            readERPResponse(priceResponse)
        ]);
        if (!itemResponse.ok || !priceResponse.ok) {
            console.error("Menu or price retrieval failed.");
            return res.status(502).json({
                error: "Could not retrieve menu and prices from ERPNext."
            });
        }
        const prices = priceResult.data || [];
        const priceMap = new Map(
            prices.map(price => [price.item_code, price])
        );
        const allItems = itemResult.data || [];
        const pricedItems = allItems
            .filter(item => priceMap.has(item.item_code))
            .map(item => {
                const price = priceMap.get(item.item_code);
                return {
                    ...item,
                    price: Number(price.price_list_rate),
                    currency: price.currency
                };
            });
        console.log(
            `Menu loaded: ${pricedItems.length} priced items; ` +
            `${allItems.length - pricedItems.length} items excluded without prices.`
        );
        return res.status(200).json({
            items: pricedItems
        });
    } catch (error) {
        console.error("Menu retrieval error:", error.message);
        return res.status(502).json({
            error: "ERPNext connection failed."
        });
    }
});// ORDER API — Submit a customer order
// Public endpoint. Customer must already exist in ERPNext.
app.post("/", async (req, res) => {
    try {
        const { items } = req.body || {};

        if (
            !Array.isArray(items) ||
            items.length === 0 ||
            items.length > 50
        ) {
            return res.status(400).json({
                error: "The order must contain between 1 and 50 items."
            });
        }

        const validatedItems = [];

        for (const item of items) {
            if (
                !item ||
                typeof item.item_code !== "string" ||
                !item.item_code.trim() ||
                typeof item.qty !== "number" ||
                !Number.isFinite(item.qty) ||
                item.qty <= 0
            ) {
                return res.status(400).json({
                    error: "Each item must have a valid item_code and a positive quantity."
                });
            }

            validatedItems.push({
                item_code: item.item_code.trim(),
                qty: item.qty
            });
        }

        const today = new Date().toISOString().slice(0, 10);

        const order = {
            doctype: "Sales Order",
            customer: "Walk-in Customer",
            transaction_date: today,
            delivery_date: today,
            items: validatedItems
        };

        const response = await fetch(
            `${ERP_BASE_URL}/api/resource/Sales Order`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(order)
            }
        );

        const result = await readERPResponse(response);

        if (!response.ok) {
            console.error(
                "ERPNext order creation failed:",
                result.exception || result.message || response.status
            );

            return res.status(422).json({
                error: "ERPNext could not create the order.",
                details: result.exception || result.message || "Order validation failed."
            });
        }

        const createdOrder = result.data;

        return res.status(201).json({
            message: "Order created successfully.",
            order: {
                order_id: createdOrder.name,
                customer: createdOrder.customer,
                transaction_date: createdOrder.transaction_date,
                grand_total: createdOrder.grand_total,
                status: createdOrder.status,
                items: createdOrder.items
            }
        });

    } catch (error) {
        console.error("Order creation error:", error.message);

        return res.status(502).json({
            error: "ERPNext connection failed."
        });
    }
});

// KITCHEN API — Retrieve kitchen queue
// Only submitted orders that are not completed or cancelled.
app.get(
    "/kitchen/orders",
    authenticate,
    allowRoles("GoGo Kitchen Staff", "GoGo Admin"),
    async (req, res) => {
        try {
            const fields = [
                "name",
                "customer",
                "transaction_date",
                "delivery_date",
                "status",
                "docstatus",
                "custom_kitchen_status",
                "items",
                "creation"
            ];

            const filters = [
                ["Sales Order", "docstatus", "=", 1]
            ];
            const params = new URLSearchParams({
                fields: JSON.stringify(fields),
                filters: JSON.stringify(filters),
                limit_page_length: "100",
                order_by: "creation asc"
            });
            const response = await fetch(
                `${ERP_BASE_URL}/api/resource/Sales Order?${params}`
            );
            const result = await readERPResponse(response);
            if (!response.ok) {
                console.error(
                    "Kitchen queue retrieval failed:",
                    result.exception || result.message || response.status
                );
                return res.status(502).json({
                    error: "Could not retrieve kitchen queue from ERPNext."
                });
            }
            const orders = (result.data || []).filter(order => {
                const kitchenStatus = (
                    order.custom_kitchen_status || ""
                ).toUpperCase();
                return !["COMPLETED", "CANCELLED"].includes(kitchenStatus);
            });
            return res.status(200).json({ orders });

        } catch (error) {
            console.error("Kitchen queue error:", error.message);

            return res.status(502).json({
                error: "ERPNext connection failed."
            });
        }
    }
);

// CASHIER API — Retrieve orders awaiting payment
app.get(
    "/pending",
    authenticate,
    allowRoles("GoGo Cashier", "GoGo Admin"),
    async (req, res) => {
        try {
            const fields = [
                "name",
                "customer",
                "transaction_date",
                "creation",
                "grand_total",
                "status",
                "docstatus",
                "items"
            ];
            const filters = [
                ["Sales Order", "docstatus", "=", 0],
                ["Sales Order", "customer", "=", "Walk-in Customer"]
            ];
            const params = new URLSearchParams({
                fields: JSON.stringify(fields),
                filters: JSON.stringify(filters),
                limit_page_length: "100",
                order_by: "creation asc"
            });
            const response = await fetch(
                `${ERP_BASE_URL}/api/resource/Sales Order?${params}`
            );
            const result = await readERPResponse(response);
            if (!response.ok) {
                console.error(
                    "Pending orders retrieval failed:",
                    result.exception || result.message || response.status
                );
                return res.status(502).json({
                    error: "Could not retrieve pending orders from ERPNext."
                });
            }
            return res.status(200).json({
                orders: result.data || []
            });
        } catch (error) {
            console.error("Pending orders error:", error.message);
            return res.status(502).json({
                error: "ERPNext connection failed."
            });
        }
    }
);

// CASHIER API — Confirm payment and submit a kiosk order
app.post(
    "/:orderId/confirm-payment",
    authenticate,
    allowRoles("GoGo Cashier", "GoGo Admin"),
    async (req, res) => {
        try {
            const orderId = encodeURIComponent(req.params.orderId);

            // Retrieve the existing Sales Order
            const getResponse = await fetch(
                `${ERP_BASE_URL}/api/resource/Sales Order/${orderId}`
            );

            const orderResult = await readERPResponse(getResponse);

            if (getResponse.status === 404) {
                return res.status(404).json({
                    error: "Order not found."
                });
            }

            if (!getResponse.ok) {
                return res.status(502).json({
                    error: "Could not retrieve order from ERPNext."
                });
            }

            const order = orderResult.data;

            // Only allow kiosk orders
            if (order.customer !== "Walk-in Customer") {
                return res.status(403).json({
                    error: "Only kiosk orders can be confirmed here."
                });
            }

            // Prevent duplicate submission
            if (order.docstatus !== 0) {
                return res.status(409).json({
                    error: "Order is not awaiting payment confirmation.",
                    docstatus: order.docstatus
                });
            }

            // Submit the Sales Order in ERPNext
            const submitResponse = await fetch(
                `${ERP_BASE_URL}/api/method/frappe.client.submit`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        doc: JSON.stringify(order)
                    })
                }
            );

            const submitResult = await readERPResponse(submitResponse);

            if (!submitResponse.ok) {
                console.error(
                    "Payment confirmation failed:",
                    submitResult.exception ||
                    submitResult.message ||
                    submitResponse.status
                );

                return res.status(422).json({
                    error: "Could not submit the order in ERPNext.",
                    details: submitResult.exception ||
                        submitResult.message ||
                        "Submission failed."
                });
            }

            const submittedOrder = submitResult.message;

            return res.status(200).json({
                message: "Payment confirmed and order submitted successfully.",
                order: {
                    order_id: submittedOrder.name,
                    customer: submittedOrder.customer,
                    docstatus: submittedOrder.docstatus,
                    status: submittedOrder.status,
                    grand_total: submittedOrder.grand_total
                }
            });

        } catch (error) {
            console.error(
                "Payment confirmation error:",
                error.message
            );

            return res.status(502).json({
                error: "ERPNext connection failed."
            });
        }
    }
);
// ORDER API — Retrieve all orders
app.get(
    "/",
    authenticate,
    allowRoles("GoGo Cashier", "GoGo Kitchen Staff", "GoGo Admin"),
    async (req, res) => {
        try {
            const fields = [
                "name",
                "customer",
                "transaction_date",
                "grand_total",
                "status",
                "docstatus",
                "custom_kitchen_status",
                "items"
            ];

            const params = new URLSearchParams({
                fields: JSON.stringify(fields),
                limit_page_length: "100",
                order_by: "creation desc"
            });

            const response = await fetch(
                `${ERP_BASE_URL}/api/resource/Sales Order?${params}`
            );

            const result = await readERPResponse(response);

            if (!response.ok) {
                return res.status(502).json({
                    error: "Could not retrieve orders from ERPNext."
                });
            }

            res.json({ orders: result.data || [] });

        } catch (error) {
            console.error("Order retrieval error:", error.message);
            res.status(502).json({ error: "ERPNext connection failed." });
        }
    }
);

// ORDER API — Retrieve individual order
app.get(
    "/:orderId",
    authenticate,
    allowRoles("GoGo Cashier", "GoGo Kitchen Staff", "GoGo Admin"),
    async (req, res) => {
        try {
            const orderId = encodeURIComponent(req.params.orderId);

            const response = await fetch(
                `${ERP_BASE_URL}/api/resource/Sales Order/${orderId}`
            );

            const result = await readERPResponse(response);

            if (response.status === 404) {
                return res.status(404).json({ error: "Order not found." });
            }

            if (!response.ok) {
                return res.status(502).json({
                    error: "Could not retrieve order from ERPNext."
                });
            }

            res.json({ order: result.data });

        } catch (error) {
            console.error("Order detail error:", error.message);
            res.status(502).json({ error: "ERPNext connection failed." });
        }
    }
);

// KITCHEN API — Update kitchen order status
app.patch(
    "/kitchen/orders/:orderId/status",
    authenticate,
    allowRoles("GoGo Kitchen Staff", "GoGo Admin"),
    async (req, res) => {
        try {
            const { status } = req.body || {};
            const newStatus = String(status || "").toUpperCase();
            const transitions = {
                PENDING: ["PREPARING"],
                PREPARING: ["READY"],
                READY: ["COMPLETED"],
                COMPLETED: [],
                CANCELLED: []
            };
            if (!Object.prototype.hasOwnProperty.call(transitions, newStatus)) {
                return res.status(400).json({
                    error: "Invalid kitchen status."
                });
            }
            const orderId = encodeURIComponent(req.params.orderId);
            const getResponse = await fetch(
                `${ERP_BASE_URL}/api/resource/Sales Order/${orderId}`
            );
            const getResult = await readERPResponse(getResponse);
            if (getResponse.status === 404) {
                return res.status(404).json({
                    error: "Order not found."
                });
            }
            if (!getResponse.ok) {
                return res.status(502).json({
                    error: "Could not retrieve order from ERPNext."
                });
            }
            const order = getResult.data;
            if (order.docstatus !== 1) {
                return res.status(409).json({
                    error: "Only submitted orders can have their kitchen status updated."
                });
            }
            const currentStatus = String(
                order.custom_kitchen_status || "PENDING"
            ).toUpperCase();
            if (!transitions[currentStatus] ||
                !transitions[currentStatus].includes(newStatus)) {
                return res.status(409).json({
                    error: "Invalid status transition.",
                    current_status: currentStatus,
                    requested_status: newStatus
                });
            }
            const updateResponse = await fetch(
                `${ERP_BASE_URL}/api/resource/Sales Order/${orderId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        custom_kitchen_status: newStatus
                    })
                }
            );
            const updateResult = await readERPResponse(updateResponse);
            if (!updateResponse.ok) {
                console.error(
                    "Kitchen status update failed:",
                    updateResult.exception ||
                    updateResult.message ||
                    updateResponse.status
                );
                return res.status(422).json({
                    error: "Could not update kitchen status in ERPNext."
                });
            }
            return res.status(200).json({
                message: "Kitchen status updated successfully.",
                order_id: order.name,
                previous_status: currentStatus,
                kitchen_status: newStatus
            });
        } catch (error) {
            console.error("Kitchen status update error:", error.message);
            return res.status(502).json({
                error: "ERPNext connection failed."
            });
        }
    }
);
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Order service listening on port ${PORT}`);
});
