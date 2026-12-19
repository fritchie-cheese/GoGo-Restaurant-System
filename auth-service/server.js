
const express = require("express");
const jwt = require("jsonwebtoken");

const app = express();

// CORS — Allow local frontend development
app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin === "http://localhost:5173") {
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
const PORT = process.env.PORT || 3001;
const ERP_BASE_URL = process.env.ERP_BASE_URL;

app.use(express.json({ limit: "10kb" }));

const ALLOWED_ROLES = [
    "GoGo Cashier",
    "GoGo Kitchen Staff",
    "GoGo Admin"
];

const ALLOWED_TRANSITIONS = {
    PENDING: ["PREPARING"],
    PREPARING: ["READY"],
    READY: ["COMPLETED"],
    COMPLETED: [],
    CANCELLED: []
};

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        service: "geek-resto-auth-service",
        status: "ok"
    });
});

// LOGIN: Authenticate through ERPNext and issue JWT
app.post("/login", async (req, res) => {
    const { email, password } = req.body || {};

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !password
    ) {
        return res.status(400).json({
            error: "Email and password are required."
        });
    }

    if (!process.env.JWT_SECRET || !ERP_BASE_URL) {
        return res.status(500).json({
            error: "Authentication service is not configured."
        });
    }

    try {
        // Step 1: Authenticate the individual ERPNext user
        const loginResponse = await fetch(
            `${ERP_BASE_URL}/api/method/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                   usr: email.trim(),
                   pwd: password
                })
            }
        );

        if (!loginResponse.ok) {
            console.error(
                "ERPNext login rejected:",
                loginResponse.status
            );

            return res.status(401).json({
                error: "Invalid email or password."
            });
        }

        // Extract the authenticated user's ERPNext session
        const cookies = loginResponse.headers.getSetCookie();
        const sidCookie = cookies
            .map(cookie => cookie.split(";")[0])
            .find(cookie => cookie.startsWith("sid="));

        if (!sidCookie) {
            return res.status(502).json({
                error: "ERPNext did not provide a valid session."
            });
        }

        // Step 2: Retrieve the role using the SAME user's session
        const roleResponse = await fetch(
            `${ERP_BASE_URL}/api/method/gogo_get_current_role`,
            {
                method: "GET",
                headers: {
                    Cookie: sidCookie
                }
            }
        );

        if (!roleResponse.ok) {
            return res.status(502).json({
                error: "Could not retrieve the user's ERPNext role."
            });
        }

        const roleData = await roleResponse.json();

        const authenticatedUser = roleData.message?.user;
        const roles = roleData.message?.roles;

        if (
            typeof authenticatedUser !== "string" ||
            authenticatedUser.toLowerCase() !== email.trim().toLowerCase() ||
            !Array.isArray(roles)
        ) {
            return res.status(502).json({
                error: "Invalid role lookup response."
            });
        }

        // Only allow recognized GoGo roles
        const verifiedRoles = roles.filter(role =>
            ALLOWED_ROLES.includes(role)
        );

        if (verifiedRoles.length !== 1) {
            return res.status(403).json({
                error: "Account does not have exactly one valid GoGo role."
            });
        }

        const role = verifiedRoles[0];

        // Step 3: Issue JWT containing verified identity and role
        const token = jwt.sign(
            {
                roles: verifiedRoles,
                role: role
            },
            process.env.JWT_SECRET,
            {
                subject: authenticatedUser,
                expiresIn: "8h"
            }
        );

        return res.status(200).json({
            message: "Login successful.",
            user: authenticatedUser,
            role: role,
            token: token,
            tokenType: "Bearer",
            expiresIn: "8h"
        });

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(502).json({
            error: "Could not connect to ERPNext."
        });
    }
});

// Verify JWT and Kitchen Staff role
function requireKitchenStaff(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            error: "Authentication required."
        });
    }

    try {
        const token = authHeader.slice(7);
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const roles = Array.isArray(decoded.roles)
            ? decoded.roles
            : [decoded.role];

        if (!roles.includes("GoGo Kitchen Staff")) {
            return res.status(403).json({
                error: "Kitchen Staff access required."
            });
        }

        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            error: "Invalid or expired token."
        });
    }
}

// Update only the Kitchen Status field
app.patch(
    "/orders/:orderId/kitchen-status",
    requireKitchenStaff,
    async (req, res) => {
        const { orderId } = req.params;
        const { status } = req.body;

        if (
            Object.keys(req.body).length !== 1 ||
            typeof status !== "string"
        ) {
            return res.status(400).json({
                error: "Request must contain only a status field."
            });
        }

        if (!Object.hasOwn(ALLOWED_TRANSITIONS, status)) {
            return res.status(400).json({
                error: "Invalid kitchen status."
            });
        }

        try {
            const baseUrl =
                "http://erpnext-proxy:3000/api/resource/Sales%20Order/";
            const orderUrl = baseUrl + encodeURIComponent(orderId);

            const existingResponse = await fetch(orderUrl);

            if (existingResponse.status === 404) {
                return res.status(404).json({
                    error: "Sales Order not found."
                });
            }

            if (!existingResponse.ok) {
                return res.status(502).json({
                    error: "Could not retrieve Sales Order from ERPNext."
                });
            }

            const existing = await existingResponse.json();
            const currentStatus =
                existing.data.custom_kitchen_status || "PENDING";

            const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];

            if (!allowed.includes(status)) {
                return res.status(409).json({
                    error: "Invalid status transition.",
                    currentStatus,
                    requestedStatus: status
                });
            }

            const updateResponse = await fetch(orderUrl, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    custom_kitchen_status: status
                })
            });

            if (!updateResponse.ok) {
                return res.status(502).json({
                    error: "ERPNext rejected the kitchen status update."
                });
            }

            const updated = await updateResponse.json();

            return res.status(200).json({
                message: "Kitchen status updated successfully.",
                orderId: updated.data.name,
                kitchenStatus: updated.data.custom_kitchen_status
            });

        } catch (error) {
            console.error("Kitchen status update error:", error.message);

            return res.status(502).json({
                error: "Could not connect to ERPNext."
            });
        }
    }
);

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Auth service listening on port ${PORT}`);
});
