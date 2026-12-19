const express = require("express");
const requireLogin = require("../middleware/auth");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const DB_PATH = path.join(__dirname, "../database/db.json");

function readDB() {
    return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

// USER PROFILE
router.get("/profile", requireLogin, (req, res) => {
    const db = readDB();

    const user = db.users.find(
        item => item.id === req.session.user.id
    );

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }

    res.json({
        success: true,
        profile: {
            id: user.id,
            username: user.username,
            role: req.session.user.role,
            createdAt: user.createdAt
        }
    });
});

// USER DASHBOARD
router.get("/dashboard", requireLogin, (req, res) => {
    const db = readDB();

    const user = db.users.find(
        item => item.id === req.session.user.id
    );

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }

    const keys = db.accessKeys
        .filter(key => key.userId === user.id)
        .map(key => ({
            id: key.id,
            revoked: key.revoked,
            expiresAt: key.expiresAt
        }));

    res.json({
        success: true,
        username: user.username,
        accountStatus: user.disabled ? "Disabled" : "Active",
        keys
    });
});

module.exports = router;