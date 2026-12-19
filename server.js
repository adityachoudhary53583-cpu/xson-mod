require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const session = require("express-session");
const path = require("path");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const adminRoutes = require("./routes/admin");
const configRoutes = require("./routes/config");

const app = express();
const PORT = process.env.PORT || 3000;

// Security
app.use(helmet({
    contentSecurityPolicy: false
}));

// Body parser
app.use(express.json());
app.use(express.urlencoded({
    extended: true
}));

// Session
app.use(session({
    name: "xson.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Static files
app.use(express.static(
    path.join(__dirname, "public")
));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/config", configRoutes);

// Home
app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        website: "XSON MOD",
        status: "online"
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Page not found"
    });
});

// Start server
app.listen(PORT, () => {
    console.log("==============================");
    console.log("       XSON MOD SERVER");
    console.log("==============================");
    console.log("Server running on port " + PORT);
});