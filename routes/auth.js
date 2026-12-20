const express = require("express");
const router = express.Router();

router.post("/login", (req, res) => {
  const { username, password } = req.body;

  // Apni real DB / env verification yahan lagao
  if (!username || !password) {
    return res.status(400).json({ success: false, message: "Username and password required" });
  }

  return res.json({
    success: true,
    role: "admin",
    message: "Logged in",
  });
});

router.post("/logout", (req, res) => {
  return res.json({ success: true, message: "Logged out" });
});

module.exports = router;