const http = require("http");

const PORT = 3000;
const ERP_BASE_URL = process.env.ERP_BASE_URL;
const AUTH_HEADER = process.env.ERP_AUTH_HEADER;

if (!ERP_BASE_URL || !AUTH_HEADER) {
    console.error("Missing ERP_BASE_URL or ERP_AUTH_HEADER.");
    process.exit(1);
}

const separator = AUTH_HEADER.indexOf(":");
if (separator < 1) {
    console.error("Invalid ERP_AUTH_HEADER format.");
    process.exit(1);
}

const authName = AUTH_HEADER.slice(0, separator).trim();
const authValue = AUTH_HEADER.slice(separator + 1).trim();

const server = http.createServer(async (req, res) => {
    try {
        const target = new URL(req.url, ERP_BASE_URL);

        const headers = new Headers();
        for (const [name, value] of Object.entries(req.headers)) {
            if (!["host", "authorization", "connection", "content-length"].includes(name.toLowerCase()) && value) {
                headers.set(name, Array.isArray(value) ? value.join(", ") : value);
            }
        }

        headers.set(authName, authValue);

        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const body = Buffer.concat(chunks);

        const response = await fetch(target, {
            method: req.method,
            headers,
            body: ["GET", "HEAD"].includes(req.method) ? undefined : body
        });

        res.writeHead(response.status, {
            "content-type": response.headers.get("content-type") || "application/json"
        });

        res.end(Buffer.from(await response.arrayBuffer()));
    } catch (error) {
        console.error("ERPNext proxy error:", error.message);
        res.writeHead(502, { "content-type": "application/json" });
        res.end(JSON.stringify({ error: "ERPNext connection failed" }));
    }
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`ERPNext proxy listening on port ${PORT}`);
});