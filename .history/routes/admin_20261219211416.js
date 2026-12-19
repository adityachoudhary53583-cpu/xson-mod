const express = require("express");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const requireAdmin = require("../middleware/admin");

const router = express.Router();

const dbPath = path.join(
    __dirname,
    "../database/db.json"
);

function readDB() {
    return JSON.parse(
        fs.readFileSync(dbPath, "utf8")
    );
}

function saveDB(data) {
    fs.writeFileSync(
        dbPath,
        JSON.stringify(data, null, 2)
    );
}

// Admin dashboard
router.get("/dashboard", requireAdmin, (req, res) => {

    const db = readDB();

    res.json({
        success: true,
        totalUsers: db.users.length,
        totalKeys: db.accessKeys.length,
        totalLogs: db.loginLogs.length
    });

});

// Create access key
router.post("/keys", requireAdmin, (req, res) => {

    try {

        const { username, expiresAt } = req.body;

        if (!username) {
            return res.status(400).json({
                success: false,
                message: "Username required"
            });
        }

        const db = readDB();

        const user = db.users.find(
            item => item.username === username
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const accessKey = crypto
            .randomBytes(24)
            .toString("hex");

        const keyHash = crypto
            .createHash("sha256")
            .update(accessKey)
            .digest("hex");

        db.accessKeys.push({
            id: crypto.randomUUID(),
            userId: user.id,
            keyHash,
            active: true,
            expiresAt: expiresAt || null,
            createdAt: new Date().toISOString()
        });

        saveDB(db);

        res.json({
            success: true,
            message: "Access key created",
            accessKey
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to create access key"
        });

    }

});

// Revoke access key
router.delete("/keys/:id", requireAdmin, (req, res) => {

    const db = readDB();

    const key = db.accessKeys.find(
        item => item.id === req.params.id
    );

    if (!key) {
        return res.status(404).json({
            success: false,
            message: "Key not found"
        });
    }

    key.active = false;

    saveDB(db);

    res.json({
        success: true,
        message: "Access key revoked"
    });

});

module.exports = router;