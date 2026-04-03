const express = require("express");
const router = express.Router();
const User = require("../models/userModel");
const isAuthenticated = require("../middleware/authMiddleware");

// ✅ Render Add Address Page
router.get("/add", isAuthenticated, (req, res) => {
  res.render("addAddress", { user: req.user });
});

// ✅ Handle Add Address Form Submission
router.post("/add", isAuthenticated, async (req, res) => {
  try {
    const {  houseNo, street, city, state, pincode, country } = req.body;

    const newAddress = {
    
      houseNo,
      street,
      city,
      state,
      pincode,
      country: country || "India",
    };

    await User.findByIdAndUpdate(
      req.user._id,
      { $push: { address: newAddress } },
      { new: true }
    );

    console.log("✅ Address added successfully");
    res.redirect("/you"); // redirect to profile or order section
  } catch (error) {
    console.error("❌ Error adding address:", error);
    res.status(500).send("Error adding address");
  }
});

module.exports = router;
