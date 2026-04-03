const express = require("express");
const router = express.Router();
const isAuthenticated = require("../middleware/authMiddleware");

// 👉 Profile Page
router.get("/", isAuthenticated, (req, res) => {
  res.render("profile", {
    user: req.user
  });
});

// 👉 Logout Route
router.get("/logout", isAuthenticated, (req, res) => {
  try {
    // Clear cookie (change name if your cookie is different)
    res.clearCookie("token");

    // Optional: destroy session if using session
    // req.session.destroy();

    res.redirect("/login");
  } catch (error) {
    console.error("Logout error:", error);
    res.redirect("/");
  }
});

module.exports = router;
