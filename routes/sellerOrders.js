const express = require("express");
const router = express.Router();

const isAuthenticated = require("../middleware/authMiddleware"); // exports isAuthenticated
const checkRole = require("../middleware/roleMiddleware"); // e.g. checkRole('seller')

const Order = require("../models/orderModel");
const Product = require("../models/productModel");
const User = require("../models/userModel");
const OTP = require("../models/deliveryOtpModel");
const twilio = require("twilio");
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
// status flow (must progress in this order)
const STATUS_FLOW = ["Ordered", "Packed", "Dispatched", "Out for Delivery", "Delivered"];
function getNextStatus(current) {
  const idx = STATUS_FLOW.indexOf(current);
  if (idx === -1) return STATUS_FLOW[0]; // default
  if (idx >= STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[idx + 1];
}

// GET seller's orders and compute allowedNextStatus (order-level)
router.get("/yourOrders", isAuthenticated, checkRole("seller"), async (req, res) => {
  try {
    const sellerId = req.user._id;

    // fetch orders and populate for display
    const orders = await Order.find({})
      .populate("orderItems.product")
      .populate("user")
      .sort({ createdAt: -1 })
      .lean();

    // For each order, compute allowedNextStatus (order-level)
    const out = orders.map(o => {
      const next = getNextStatus(o.status || "Ordered");
      return {
        ...o,
        allowedNextStatus: next
      };
    });

    // Pass to EJS; each order contains orderItems (we show each item row)
    res.render("yourOrders", { orders: out, user: req.user });
  } catch (err) {
    console.error("GET /seller/yourOrders error:", err);
    res.status(500).send("Server error");
  }
});


// POST update-order-status
// If next step is Delivered -> respond { otpRequired: true } and do NOT set Delivered here.
// Otherwise update order.status to next allowed
router.post("/update-order-status", isAuthenticated, checkRole("seller"), async (req, res) => {
  try {
    const { orderId, newStatus } = req.body;
    if (!orderId || !newStatus) return res.status(400).json({ success: false, message: "orderId and newStatus required" });

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    const current = order.status || "Ordered";
    const allowedNext = getNextStatus(current);
    if (!allowedNext) return res.status(400).json({ success: false, message: "No further status" });

    if (newStatus !== allowedNext) return res.status(400).json({ success: false, message: `Invalid status. Next allowed: ${allowedNext}` });

    // If next is Delivered -> require OTP flow
    if (newStatus === "Delivered") {
      return res.json({ success: false, otpRequired: true, message: "OTP required to mark Delivered" });
    }

    // Otherwise update
    order.status = newStatus;
    await order.save();
    res.json({ success: true, newStatus });
  } catch (err) {
    console.error("POST /update-order-status error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.post("/send-delivery-otp", async (req, res) => {
  const { phone, orderId } = req.body;
console.log("🔥 /send-delivery-otp HIT");   // DEBUG

 

    console.log("📞 Phone received:", phone);  // DEBUG

    if (!phone) {
        return res.json({ success: false, message: "Phone number missing" });
    }
  try {
    await client.verify.v2
      .services(process.env.TWILIO_VERIFY_SID)
      .verifications.create({ to: `+91${phone}`, channel: "sms" });
  
    res.json({ success: true });
  } catch (e) {
   
    res.json({ success: true, message: "DEBUG OTP SENT (Twilio skipped)" });
    
  }
});

router.post("/verify-delivery-otp", async (req, res) => {
  const { phone, otp, orderId } = req.body;

  try {
    const verification = await client.verify.v2
      .services(process.env.TWILIO_VERIFY_SID)
      .verificationChecks.create({ to: `+91${phone}`, code: otp });

    if (verification.status !== "approved") {
      return res.json({ success: false, message: "Invalid OTP" });
    }

    // Update order status
    await Order.findByIdAndUpdate(orderId, {
      status: "Delivered",
      paymentStatus: "Paid",
      paymentVerifiedBySeller: true,
      deliveredAt: new Date()
    });

    res.json({ success: true });

  } catch (err) {
    res.json({ success: false, message: "Server error" });
  }
});

// POST update payment (order-level)
router.post("/update-payment", isAuthenticated, checkRole("seller"), async (req, res) => {
  try {
    const { orderId, paymentStatus } = req.body;
    if (!orderId || !paymentStatus) return res.status(400).json({ success: false, message: "orderId and paymentStatus required" });

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });

    order.paymentStatus = paymentStatus;
    await order.save();

    res.json({ success: true, paymentStatus });
  } catch (err) {
    console.error("POST /update-payment error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
