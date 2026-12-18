
const express = require("express");
const path = require("path");

const app = express();

app.use(express.json());

// Frontend static files
app.use(express.static(path.join(__dirname, "public")));

const FASTAPI_URL = "http://127.0.0.1:8000";

// Home - Display Dashboard
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// GET - View all customers
app.get("/customers", async (req, res) => {
    try {
        const response = await fetch(`${FASTAPI_URL}/customers`);
        const data = await response.json();
        res.status(response.status).json(data);
    } catch (error) {
        res.status(500).json({
            message: "FastAPI connection failed",
            error: error.message
        });
    }
});

// GET - View customer by ID
app.get("/customers/:id", async (req, res) => {
    try {
        const response = await fetch(
            `${FASTAPI_URL}/customers/${req.params.id}`
        );
        const data = await response.json();
        res.status(response.status).json(data);
    } catch (error) {
        res.status(500).json({
            message: "FastAPI connection failed",
            error: error.message
        });
    }
});

// POST - Add new customer
app.post("/customers", async (req, res) => {
    try {
        const response = await fetch(`${FASTAPI_URL}/customers`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(req.body)
        });

        const data = await response.json();
        res.status(response.status).json(data);
    } catch (error) {
        res.status(500).json({
            message: "FastAPI connection failed",
            error: error.message
        });
    }
});

// PUT - Update customer
app.put("/customers/:id", async (req, res) => {
    try {
        const response = await fetch(
            `${FASTAPI_URL}/customers/${req.params.id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(req.body)
            }
        );

        const data = await response.json();
        res.status(response.status).json(data);
    } catch (error) {
        res.status(500).json({
            message: "FastAPI connection failed",
            error: error.message
        });
    }
});

// DELETE - Delete customer
app.delete("/customers/:id", async (req, res) => {
    try {
        const response = await fetch(
            `${FASTAPI_URL}/customers/${req.params.id}`,
            {
                method: "DELETE"
            }
        );

        const data = await response.json();
        res.status(response.status).json(data);
    } catch (error) {
        res.status(500).json({
            message: "FastAPI connection failed",
            error: error.message
        });
    }
});

// GET - Dashboard data from FastAPI
app.get("/api/dashboard", async (req, res) => {
    try {
        const response = await fetch(`${FASTAPI_URL}/dashboard`);
        const data = await response.json();

        res.status(response.status).json(data);
    } catch (error) {
        res.status(500).json({
            message: "Dashboard API connection failed",
            error: error.message
        });
    }
});

// Start Node.js server
app.listen(3000, () => {
    console.log("ShopMart Node.js server running on port 3000");
});
