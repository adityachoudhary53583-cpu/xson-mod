const express = require("express");
const crypto = require("crypto");
const rateLimit = require("express-rate-limit");

const router = express.Router();

const DB_PATH = require("path").join(__dirname, "../database/db.json");

function readDB() {
    const fs = require("fs");
    return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

function saveDB(db) {
    const fs = require("fs");
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: {
        success: false,
        message: "Too many login attempts. Try again later."
    }
});

function safeCompare(a, b) {
    const first = Buffer.from(String(a || ""));
    const second = Buffer.from(String(b || ""));

    if (first.length !== second.length) return false;

    return crypto.timingSafeEqual(first, second);
}

// LOGIN
router.post("/login", loginLimiter, (req, res) => {
    try {
        const { username, password, accessKey } = req.body;

        // Admin login
        if (
            username &&
            password &&
            safeCompare(username, process.env.ADMIN_USERNAME) &&
            safeCompare(password, process.env.ADMIN_PASSWORD)
        ) {
            return req.session.regenerate((error) => {
                if (error) {
                    return res.status(500).json({
                        success: false,
                        message: "Session error"
                    });
                }

                req.session.user = {
                    id: "admin",
                    username: process.env.ADMIN_USERNAME,
                    role: "admin"
                };

                res.json({
                    success: true,
                    message: "Admin login successful",
                    role: "admin"
                });
            });
        }

        // User access-key login
        if (!accessKey) {
            return res.status(400).json({
                success: false,
                message: "Enter username/password or access key"
            });
        }

        const db = readDB();

        const keyHash = crypto
            .createHash("sha256")
            .update(accessKey)
            .digest("hex");

        const key = db.accessKeys.find(item =>
            safeCompare(item.keyHash, keyHash)
        );

        if (!key || key.revoked === true) {
            return res.status(401).json({
                success: false,
                message: "Invalid or revoked access key"
            });
        }

        if (key.expiresAt && new Date(key.expiresAt) <= new Date()) {
            return res.status(401).json({
                success: false,
                message: "Access key has expired"
            });
        }

        const user = db.users.find(item => item.id === key.userId);

        if (!user || user.disabled === true) {
            return res.status(401).json({
                success: false,
                message: "User account not available"
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Session error"
                });
            }

            req.session.user = {
                id: user.id,
                username: user.username,
                role: "user"
            };

            res.json({
                success: true,
                message: "Login successful",
                role: "user"
            });
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});

// LOGOUT
router.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: "Logout failed"
            });
        }

        res.clearCookie("xson.sid");

        res.json({
            success: true,
            message: "Logged out successfully"
        });
    });
});

// CHECK LOGIN STATUS
router.get("/status", (req, res) => {
    res.json({
        success: true,
        loggedIn: !!(req.session && req.session.user),
        user: req.session?.user || null
    });
});

module.exports = router;