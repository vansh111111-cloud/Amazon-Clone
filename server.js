const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const express = require("express");

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();
const cookieParser = require("cookie-parser");
app.use(cookieParser());
app.set("view engine", "ejs");
app.set("views", "./views");
app.use("/uploads", express.static("uploads"));
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
// ✅ Make user available in all EJS templates
app.use((req, res, next) => {
  res.locals.user = req.user;
  next();
});
// Middleware
 app.use(cors());
 app.use(express.json());
 app.use(bodyParser.urlencoded({ extended: true }));
const registerRoute = require("./routes/register");
app.use("/", registerRoute);
// Middleware
const dashboardRoutes = require("./routes/dashboard");
app.use("/", dashboardRoutes);
// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected Successfully"))
  .catch((err) => console.error("❌ MongoDB Connection Failed:", err));
const loginRoute = require("./routes/login");
app.use("/", loginRoute);
// Routes
app.get("/", (req, res) => {
  res.render("home");
});

const settingRoute = require("./routes/setting");
app.use("/setting", settingRoute);

const orderRoutes = require("./routes/orderRoutes");
app.use("/orders", orderRoutes);
// Example routes
const productRoutes = require("./routes/productRoutes");
app.use("/products", productRoutes);

const addressRoutes = require("./routes/addressRoutes");
app.use("/address", addressRoutes);

const submitTxnRoute = require("./routes/submit-txn");
app.use("/orders", submitTxnRoute);
const sellerOrders = require("./routes/sellerOrders");
app.use("/seller", sellerOrders);

const profileRoutes = require("./routes/profile");
app.use("/profile", profileRoutes);
// Port setup
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
