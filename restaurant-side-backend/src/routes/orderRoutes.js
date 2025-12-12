const express = require("express");
const router = express.Router();
const isAuthenticated = require("../middlewares/isAuthenticated");

const {
  createOrder,
  getRestaurantOrders,
  updateOrderStatus,
} = require("../controllers/orderController");

// USER SIDE — Create Order
// POST /api/v1/restaurants/:username/orders
router.post("/restaurants/:username/orders", createOrder);

// RESTAURANT SIDE — Get Orders
// GET /api/v1/restaurants/:username/orders
router.get("/restaurants/:username/orders", isAuthenticated, getRestaurantOrders);

// RESTAURANT SIDE — Update Order Status
// PATCH /api/v1/restaurants/:username/orders/:orderId
router.patch(
  "/restaurants/:username/orders/:orderId",
  isAuthenticated,
  updateOrderStatus
);

module.exports = router;
