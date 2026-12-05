const express = require("express");
const path = require("path");

const app = express();

const PORT = Number(process.env.PORT) || 3000;
const BACKEND_URL = process.env.BACKEND_URL || "http://backend:5000";

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Form submission route
app.post("/submit", async (req, res) => {
    try {
        const { name, email, message } = req.body;

        // Send data to Flask backend
        const response = await fetch(`${BACKEND_URL}/submit`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                message
            })
        });

        const result = await response.json();

        if (!response.ok) {
            return res.status(response.status).send(escapeHtml(result.message));
        }

        res.send(`
            <h1>Success!</h1>
            <p>${escapeHtml(result.message)}</p>
            <p>Name: ${escapeHtml(result.data.name)}</p>
            <p>Email: ${escapeHtml(result.data.email)}</p>
            <a href="/">Go Back</a>
        `);

    } catch (error) {
        console.error("Backend Error:", error);

        res.status(500).send("Unable to connect to Flask Backend");
    }
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on port ${PORT}`);
});
