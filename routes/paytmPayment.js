// routes/paytmPayment.js
const express = require("express");
const router = express.Router();
const PaytmChecksum = require("paytmchecksum");
const axios = require("axios");

// Load environment variables from .env
const { PAYTM_MID, PAYTM_KEY, PAYTM_WEBSITE, PAYTM_CHANNEL_ID, PAYTM_INDUSTRY_TYPE } = process.env;

// ✅ Initiate payment
router.post("/initiate", async (req, res) => {
  try {
    const { orderId, customerId, amount } = req.body;

    const paytmParams = {};
    paytmParams["MID"] = PAYTM_MID;
    paytmParams["WEBSITE"] = PAYTM_WEBSITE;
    paytmParams["CHANNEL_ID"] = PAYTM_CHANNEL_ID;
    paytmParams["INDUSTRY_TYPE_ID"] = PAYTM_INDUSTRY_TYPE;
    paytmParams["ORDER_ID"] = orderId;
    paytmParams["CUST_ID"] = customerId;
    paytmParams["TXN_AMOUNT"] = amount.toString();
    paytmParams["CALLBACK_URL"] = `${req.protocol}://${req.get("host")}/paytm/callback`;

    const checksum = await PaytmChecksum.generateSignature(paytmParams, PAYTM_KEY);
    paytmParams["CHECKSUMHASH"] = checksum;

    res.json(paytmParams); // Send this to frontend to post to Paytm
  } catch (error) {
    console.error("Paytm Initiate Error:", error);
    res.status(500).send("Error initiating payment");
  }
});

// ✅ Callback route to verify payment
router.post("/callback", async (req, res) => {
  const receivedData = req.body;

  const checksumHash = receivedData.CHECKSUMHASH;
  delete receivedData.CHECKSUMHASH;

  const isValid = PaytmChecksum.verifySignature(receivedData, PAYTM_KEY, checksumHash);
  if (isValid) {
    // Payment verified successfully
    console.log("✅ Payment Success:", receivedData);
    // TODO: update order status and generate transaction ID in DB
    res.send("Payment Successful");
  } else {
    console.log("❌ Payment Verification Failed");
    res.send("Payment Verification Failed");
  }
});

module.exports = router;
