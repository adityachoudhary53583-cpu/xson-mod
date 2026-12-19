const express = require("express");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const requireAdmin = require("../middleware/admin");

const router = express.Router();

const DB_PATH = path.join(__dirname, "../database/db.json");

function readDB() {
    return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

function saveDB(db) {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

router.use(requireAdmin);

// ADMIN DASHBOARD
router.get("/dashboard", (req, res) => {
    const db = readDB();

    res.json({
        success: true,
        stats: {
            totalUsers: db.users.length,
            totalKeys: db.accessKeys.length,
            activeKeys: db.accessKeys.filter(
                key => !key.revoked &&
                (!key.expiresAt || new Date(key.expiresAt) > new Date())
            ).length
        }
    });
});

// CREATE USER
router.post("/users", (req, res) => {
    const { username } = req.body;

    if (!username || typeof username !== "string") {
        return res.status(400).json({
            success: false,
            message: "Valid username required"
        });
    }

    const cleanUsername = username.trim();

    if (!/^[a-zA-Z0-9_-]{3,30}$/.test(cleanUsername)) {
        return res.status(400).json({
            success: false,
            message: "Username must be 3-30 characters"
        });
    }

    const db = readDB();

    if (db.users.some(user =>
        user.username.toLowerCase() === cleanUsername.toLowerCase()
    )) {
        return res.status(409).json({
            success: false,
            message: "Username already exists"
        });
    }

    const user = {
        id: crypto.randomUUID(),
        username: cleanUsername,
        disabled: false,
        createdAt: new Date().toISOString()
    };

    db.users.push(user);
    saveDB(db);

    res.status(201).json({
        success: true,
        message: "User created successfully",
        user
    });
});

// CREATE ACCESS KEY
router.post("/keys", (req, res) => {
    const { userId, days } = req.body;

    const duration = Number(days);

    if (!userId || !Number.isInteger(duration) ||
        duration < 1 || duration > 3650) {
        return res.status(400).json({
            success: false,
            message: "Valid user ID and duration (1-3650 days) required"
        });
    }

    const db = readDB();
    const user = db.users.find(item => item.id === userId);

    if (!user || user.disabled) {
        return res.status(404).json({
            success: false,
            message: "Active user not found"
        });
    }

    const accessKey = crypto.randomBytes(32).toString("hex");

    const keyHash = crypto
        .createHash("sha256")
        .update(accessKey)
        .digest("hex");

    const keyRecord = {
        id: crypto.randomUUID(),
        userId,
        keyHash,
        revoked: false,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(
            Date.now() + duration * 24 * 60 * 60 * 1000
        ).toISOString()
    };

    db.accessKeys.push(keyRecord);
    saveDB(db);

    res.status(201).json({
        success: true,
        message: "Access key created. Save it securely; it cannot be shown again.",
        accessKey,
        expiresAt: keyRecord.expiresAt
    });
});

// LIST USERS
router.get("/users", (req, res) => {
    const db = readDB();

    res.json({
        success: true,
        users: db.users
    });
});

// REVOKE ACCESS KEY
router.post("/keys/:id/revoke", (req, res) => {
    const db = readDB();

    const key = db.accessKeys.find(
        item => item.id === req.params.id
    );

    if (!key) {
        return res.status(404).json({
            success: false,
            message: "Access key not found"
        });
    }

    key.revoked = true;
    saveDB(db);

    res.json({
        success: true,
        message: "Access key revoked successfully"
    });
});

// ENABLE / DISABLE USER
router.post("/users/:id/status", (req, res) => {
    const db = readDB();

    const user = db.users.find(
        item => item.id === req.params.id
    );

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        });
    }

    user.disabled = req.body.disabled === true;
    saveDB(db);

    res.json({
        success: true,
        message: user.disabled ? "User disabled" : "User enabled"
    });
});

module.exports = router;