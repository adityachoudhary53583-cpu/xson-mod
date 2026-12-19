require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const session = require("express-session");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Security settings
app.use(helmet({
    contentSecurityPolicy: false
}));

// Read JSON data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || "change-this-secret-before-deployment",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Static website files
app.use(express.static(path.join(__dirname, "public")));

// Home route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        website: "XSON MOD",
        status: "online"
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Page not found"
    });
});

// Start server
app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("       XSON MOD SERVER");
    console.log("--------------------------------");
    console.log(`Server running on port ${PORT}`);
});