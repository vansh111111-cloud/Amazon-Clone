const express = require("express");
const router = express.Router();
const isAuthenticated = require("../middleware/authMiddleware");
const Order = require("../models/orderModel");
const Product = require("../models/productModel");
const User = require("../models/userModel");

// Submit Transaction ID
router.post("/submit-txn", isAuthenticated, async (req, res) => {
  try {

 
  
    const { productId, quantity, transactionId } = req.body;
 // Fetch user
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).send("User not found");


    // Validate product
    const product = await Product.findById(productId);
    if (!product) return res.status(404).send("Product not found");

    // Build selectedAddress object from flat form inputs
    
 // Get address from user schema
    if (!user.address || user.address.length === 0) {
      return res.status(400).send("No delivery address found for user");
    }
    const userAddress = user.address[0]; // use first saved address

   
    // Validate address
   

    // Create order
    const order = new Order({
      user: req.user._id,
      orderItems: [
        {
          product: product._id,
          quantity: quantity,
          price: product.price
        }
      ],
      transactionId: transactionId,
      totalAmount: product.price * quantity,
      shippingAddress: {
      fullName: user.firstName + " " + user.lastName,
            phone: user.phone,
            address: user.address[0].houseNo + ", " + user.address[0].street,
            city: user.address[0].city,
            state: user.address[0].state,
            postalCode: user.address[0].pincode
      },
      status: "Ordered",
      paymentMethod: "Online",
      paymentStatus: "Verifying Payment"
    });

    await order.save();

    // Redirect to My Orders page
    res.redirect("/orders");
  } catch (err) {
    console.error("❌ Error submitting transaction:", err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
