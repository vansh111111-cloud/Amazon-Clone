const mongoose = require("mongoose");

const deliveryOtpSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
  otp: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 300 } // 5 minutes
});

module.exports = mongoose.model("DeliveryOTP", deliveryOtpSchema);
