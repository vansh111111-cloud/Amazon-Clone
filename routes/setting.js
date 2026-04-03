const express = require("express");
const router = express.Router();
const  isAuthenticated  = require("../middleware/authMiddleware");

// GET /setting → show the settings page
router.get("/", isAuthenticated, (req, res) => {
  res.render("setting", { user: req.user });
});

module.exports = router;
