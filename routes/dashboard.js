// routes/dashboard.js
const express = require("express");
const router = express.Router();
const Product = require("../models/productModel");
const  isAuthenticated  = require("../middleware/authMiddleware");

router.get("/dashboard",isAuthenticated , async (req, res) => {
  const products = await Product.find();
  res.render("dashboard", { products, query: null ,user: req.user });
});

router.get("/search", isAuthenticated, async (req, res) => {
  const query = req.query.query;

  let products;

  if (query) {
    products = await Product.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { category: { $regex: query, $options: "i" } }
      ]
    });
  } else {
    products = await Product.find();
  }

  res.render("dashboard", {
    products,
    query,
    user: req.user   // ⚠️ VERY IMPORTANT (warna header/nav break ho sakta hai)
  });
});

module.exports = router;
