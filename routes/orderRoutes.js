const express = require("express");
const router = express.Router();
const Order = require("../models/orderModel");
const Product = require("../models/productModel");
const isAuthenticated = require("../middleware/authMiddleware");
const User = require("../models/userModel");

// Show user's all orders
router.get("/", isAuthenticated, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("orderItems.product")
      .sort({ createdAt: -1 });

    res.render("you", { orders });
  } catch (error) {
    console.error("Error fetching orders:", error.message);
    res.status(500).send("❌ Server error fetching orders");
  }
});

// Example route to create a new order (temporary)
router.post("/create", isAuthenticated, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).send("❌ Product not found");

    const transactionId = "TXN-" + Math.random().toString(36).substring(2, 10).toUpperCase();

    const order = new Order({
      user: req.user._id,
      orderItems: [{ product: product._id, quantity, price: product.price }],
      transactionId,
      totalAmount: product.price * quantity,
      shippingAddress: {
        fullName: req.user.name || "No Name",
        phone: req.user.phone || "Unknown",
        address: "Auto-filled address",
        city: "Unknown",
        state: "Unknown",
        postalCode: "000000",
      },
      paymentMethod: "COD",
      paymentStatus: "Pending",
    });

    await order.save();
    res.redirect("/orders");
  } catch (error) {
    console.error("Order creation error:", error.message);
    res.status(500).send("❌ Error creating order");
  }
});

// ✅ Confirm order route
router.post("/confirm", isAuthenticated, async (req, res) => {
  try {
    const { productId, quantity, paymentMethod } = req.body;

    const product = await Product.findById(productId);
    const user = await User.findById(req.user._id);

    if (!product) {
      return res.status(404).send("Product not found.");
    }

const shippingAddress = (user.address && user.address.length > 0) ? user.address[0] : null;
    // ✅ Render confirmation page for both COD or Online
    res.render("confirmOrder", {
      user,
      product,
      quantity,
      total: product.price * quantity,
      paymentMethod,
      shippingAddress,
    });
  } catch (err) {
    console.error("❌ Error confirming order:", err);
    res.status(500).send("Server error");
  }
});

// Online payment route
router.post("/payment", isAuthenticated, async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    const product = await Product.findById(productId);
    const user = await User.findById(req.user._id);

    if (!product) return res.status(404).send("Product not found.");

    const total = product.price * quantity;

    // Render the payment page
    res.render("paymentPage", {
      user,
      product,
      quantity,
      total,
    });
  } catch (err) {
    console.error("❌ Error loading payment page:", err);
    res.status(500).send("Server error");
  }
});
module.exports = router;
