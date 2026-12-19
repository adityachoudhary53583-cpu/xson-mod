const express = require("express");
const requireLogin = require("../middleware/auth");

const router = express.Router();

// Get logged-in user profile
router.get("/profile", requireLogin, (req, res) => {

    res.json({
        success: true,
        user: {
            id: req.session.user.id,
            username: req.session.user.username,
            role: req.session.user.role
        }
    });

});

// Get dashboard information
router.get("/dashboard", requireLogin, (req, res) => {

    res.json({
        success: true,
        website: "XSON MOD",
        message: "Welcome to XSON MOD Dashboard",
        sections: [
            "ESP",
            "COMBAT",
            "TOOLS",
            "SKIN"
        ]
    });

});

module.exports = router;