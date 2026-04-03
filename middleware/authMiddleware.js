const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const dotenv = require("dotenv");

dotenv.config();

const isAuthenticated = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).redirect("/login"); // Not logged in
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find the user from DB
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).redirect("/login");
    }

    req.user = user; // attach user info to req
    next();
  } catch (error) {
    console.error("Auth Error:", error.message);
    res.status(401).redirect("/login");
  }
};

module.exports = isAuthenticated;
