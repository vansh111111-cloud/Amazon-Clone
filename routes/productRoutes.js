const express = require("express");
const router = express.Router();
const Product = require("../models/productModel");
const isAuthenticated = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware"); // ✅ added

// ✅ Show add product page
router.get("/add", isAuthenticated, checkRole("seller"), (req, res) => {
  res.render("addProduct", { user: req.user });
});

// ✅ Handle form submission with image upload
router.post(
  "/add",
  isAuthenticated,
  checkRole("seller"),
  upload.single("image"), // ✅ added multer middleware
  async (req, res) => {
    try {
      const { name, category, price, stock, description } = req.body;

    // ✅ Store image path instead of buffer
       const imagePath = req.file ? `/uploads/${req.file.filename}` : "";

      const newProduct = new Product({
        name,
        category,
        price,
        stock,
        description,
        seller: req.user._id,
        images: imagePath ? [imagePath] : [],
      });

     

      await newProduct.save();
      res.redirect("/dashboard");
    } catch (error) {
      console.error("❌ Error adding product:", error);
      res.status(500).send("Error adding product");
    }
  }
);

// ✅ Product details page
router.get("/:id",isAuthenticated, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).send("❌ Product not found");
    }

    // Find similar products (same category)
    const similarProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
    }).limit(4);

    res.render("productDetail", { product, similarProducts, user: req.user });
  } catch (error) {
    console.error("❌ Error fetching product:", error);
    res.status(500).send("Error loading product details");
  }
});
// ✅ Buy Now Page
router.get("/:id/buy",isAuthenticated, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).send("❌ Product not found");

    // Get user address (if logged in)
    const user = req.user;
     const quantity =1;
    res.render("buyNow", { product, user , quantity });
  } catch (error) {
    console.error("❌ Error loading buy page:", error);
    res.status(500).send("Error loading buy page");
  }
});
module.exports = router;
