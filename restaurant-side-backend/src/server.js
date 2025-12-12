require("dotenv").config();

// ======================
// DEBUG ENVIRONMENT VARIABLES
// ======================
console.log("=== ENV DEBUG START ===");
console.log("MONGO_URL:", process.env.MONGO_URL);
console.log("R2_BUCKET:", process.env.R2_BUCKET);
console.log("R2_ACCOUNT_ID:", process.env.R2_ACCOUNT_ID);
console.log("R2_PUBLIC_URL:", process.env.R2_PUBLIC_URL);
console.log("=== ENV DEBUG END ===");

// ======================
// IMPORTS
// ======================
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const http = require("http");
const { Server } = require("socket.io");

// ROUTES
const authRoutes = require("./routes/auth.routes.js");
const menuRoutes = require("./routes/menuRoutes.js");      // <--- CORRECT FILE NAME
const dishRoutes = require("./routes/dishRoutes.js");
const orderRoutes = require("./routes/orderRoutes.js");
const restaurantRoutes = require("./routes/restaurant.routes.js");

// MIDDLEWARES
const errorMiddleware = require("./middlewares/error.js");

// SOCKET HANDLER
const socketHandler = require("./config/socket.js");

// ======================
// EXPRESS APP
// ======================
const app = express();

// ======================
// CORS CONFIG
// ======================
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  })
);

// ======================
// GLOBAL MIDDLEWARES
// ======================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Debug request logger
app.use((req, res, next) => {
  console.log(`[${req.method}] ${req.url}`);
  next();
});

// ======================
// MONGO CONNECTION
// ======================
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error("Mongo Connection Error:", err));

// ======================
// SOCKET.IO SETUP
// ======================
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
  },
});

app.set("io", io);
socketHandler(io);

// ======================
// ROUTES
// ======================

// AUTH (public)
app.use("/api/auth", authRoutes);

// RESTAURANT ROUTES
app.use("/api/v1/restaurant", restaurantRoutes);

// MENU ROUTES  
// Example URLs created:
// GET    /api/v1/restaurants/:username/menu
// POST   /api/v1/restaurants/:username/menu
// DELETE /api/v1/restaurants/:username/menu/:id
app.use("/api/v1", menuRoutes);

// DISH ROUTES  
// GET    /api/v1/restaurants/:username/dishes/:dishId
// PATCH  /api/v1/restaurants/:username/dishes/:dishId
// DELETE /api/v1/restaurants/:username/dishes/:dishId
app.use("/api/v1", dishRoutes);

// ORDER ROUTES
app.use("/api/v1", orderRoutes);

// Health Check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Backend running successfully!",
  });
});

// ======================
// 404 HANDLER
// ======================
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// ======================
// GLOBAL ERROR HANDLER
// ======================
app.use(errorMiddleware);

// ======================
// START SERVER
// ======================
const PORT = process.env.PORT || 5001;

server.listen(PORT, () =>
  console.log(`🚀 Server running on port ${PORT}`)
);
