const express = require("express");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const dbPath = path.join(
    __dirname,
    "../database/db.json"
);

// Read database
function readDB() {
    return JSON.parse(
        fs.readFileSync(dbPath, "utf8")
    );
}

// Save database
function saveDB(data) {
    fs.writeFileSync(
        dbPath,
        JSON.stringify(data, null, 2)
    );
}

// Login API
router.post("/login", async (req, res) => {

    try {

        const { accessKey } = req.body;

        if (!accessKey || typeof accessKey !== "string") {
            return res.status(400).json({
                success: false,
                message: "Access key is required"
            });
        }

        const db = readDB();

        const key = db.accessKeys.find(
            item => item.keyHash &&
            bcrypt.compareSync(accessKey, item.keyHash)
        );

        if (!key || key.active === false) {
            return res.status(401).json({
                success: false,
                message: "Invalid access key"
            });
        }

        if (key.expiresAt &&
            new Date(key.expiresAt) <= new Date()) {

            return res.status(401).json({
                success: false,
                message: "Access key expired"
            });
        }

        const user = db.users.find(
            item => item.id === key.userId
        );

        if (!user || user.active === false) {
            return res.status(403).json({
                success: false,
                message: "Account unavailable"
            });
        }

        req.session.regenerate(err => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Session error"
                });
            }

            req.session.user = {
                id: user.id,
                username: user.username,
                role: user.role || "user"
            };

            res.json({
                success: true,
                message: "Login successful",
                user: req.session.user
            });

        });

    } catch (error) {

        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Server error"
        });

    }

});

// Logout API
router.post("/logout", (req, res) => {

    req.session.destroy(() => {

        res.clearCookie("connect.sid");

        res.json({
            success: true,
            message: "Logout successful"
        });

    });

});

// Check login status
router.get("/me", (req, res) => {

    res.json({
        success: true,
        loggedIn: !!req.session.user,
        user: req.session.user || null
    });

});

module.exports = router;