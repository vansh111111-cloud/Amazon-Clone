const mongoose = require("mongoose");

// Define each product inside an order
const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product", // linked to your productModel
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    default: 1,
  },
  price: {
    type: Number,
    required: true,
  },
});

// Main Order Schema
const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    orderItems: [orderItemSchema], // multiple products per order

    transactionId: {
      type: String,
      required: true,
      unique: true,
    },

    totalAmount: {
      type: Number,
      required: true,
    },

    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
    },

    status: {
      type: String,
      enum: [
        "Ordered",          // when user confirms order
        "Packed",           // after warehouse packs
        "Dispatched",       // shipped from seller
        "Out for Delivery", // delivery boy picked it
        "Delivered",        // delivered successfully
        "Cancelled",        // cancelled by user/seller
      ],
      default: "Ordered",
    },

    paymentMethod: {
      type: String,
      enum: ["COD", "Online"],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: ["Verifying Payment", "Paid", "Failed"],
      default: "Pending",
    },

    // ✅ New field: whether seller/admin has verified online payment
        paymentVerifiedBySeller: {
          type: Boolean,
          default: false,  // false until verified
        },

    orderedAt: {
      type: Date,
      default: Date.now,
    },

    deliveredAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
