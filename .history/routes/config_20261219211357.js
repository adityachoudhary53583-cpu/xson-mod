const express = require("express");
const fs = require("fs");
const path = require("path");
const requireLogin = require("../middleware/auth");

const router = express.Router();

const configPath = path.join(
    __dirname,
    "../database/config.json"
);

// Read website configuration
function readConfig() {
    return JSON.parse(
        fs.readFileSync(configPath, "utf8")
    );
}

// Get website configuration
router.get("/", requireLogin, (req, res) => {

    try {

        const config = readConfig();

        res.json({
            success: true,
            website: config.website,
            features: config.features,
            servers: config.servers
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Unable to load configuration"
        });

    }

});

module.exports = router;