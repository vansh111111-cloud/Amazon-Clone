const express = require("express");
const router = express.Router();
const twilio = require("twilio");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

// Load environment variables
dotenv.config();

// MongoDB User Schema
// Import the main User model with role and other fields
const User = require("../models/userModel");

// Twilio Client
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Temporary in-memory store for users waiting for OTP verification
let pendingUsers = {};

// Step 1️⃣: Send OTP
router.post("/send-otp", async (req, res) => {
  const { firstName, lastName, email, phone, password, gender } = req.body;

  if (!phone) {
    return res.status(400).send("❌ Phone number is missing from form data.");
  }

  try {
    // Save temporary user data before OTP verification
    pendingUsers[phone] = { firstName, lastName, email, phone, password, gender };

    await client.verify.v2
      .services(process.env.TWILIO_VERIFY_SID)
      .verifications.create({ to: `+91${phone}`, channel: "sms" });

    console.log("✅ OTP sent successfully to:", phone);
    res.render("verify-otp", { phone }); // Render OTP input page
  } catch (error) {
    console.error("❌ Error sending OTP:", error.message);
    res.status(500).send("Error sending OTP. Check Twilio settings.");
  }
});

// Step 2️⃣: Verify OTP
router.post("/verify-otp", async (req, res) => {
  const { phone, otp } = req.body;

  try {
    const verification = await client.verify.v2
      .services(process.env.TWILIO_VERIFY_SID)
      .verificationChecks.create({ to: `+91${phone}`, code: otp });

    if (verification.status === "approved") {
      const userData = pendingUsers[phone];
      if (!userData) {
        return res.status(400).send("❌ Session expired or invalid. Please register again.");
      }

      // Hash password
      const hashedPassword = userData.password;

      // Save to MongoDB
      const newUser = new User({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        phone: userData.phone,
        password: hashedPassword,
        gender: userData.gender,
        role:"user",
      });

      await newUser.save();

      // Remove from temporary store
      delete pendingUsers[phone];

      console.log("✅ User registered successfully:", userData.email);
      res.send("✅ Registration successful! You can now log in.");
    } else {
      res.send("❌ Incorrect OTP. Please try again.");
    }
  } catch (error) {
    console.error("❌ Error verifying OTP:", error.message);
    res.status(500).send("Error verifying OTP. Please try again.");
  }
});

// Step 3️⃣: Render Registration Page
router.get("/register", (req, res) => {
  res.render("register");
});

module.exports = router;
