const Customer = require("../models/customers");




// RESTAURANT SIDE: Get all orders
exports.getRestaurantOrders = async (req, res) => {
  try {
    const { username } = req.params;
    const { status } = req.query;

    const filter = { restaurantId: username };
    if (status && status !== "all") filter.status = status;

    const orders = await Customer.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    res.json({ orders });
  } catch (err) {
    console.error("getRestaurantOrders error:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};


// RESTAURANT SIDE: Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { username, orderId } = req.params;
    const { status } = req.body;

    const validStatuses = ["pending", "preparing", "ready", "completed"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ msg: "Invalid status" });
    }

    const order = await Customer.findOne({
      _id: orderId,
      restaurantId: username,
    });

    if (!order) return res.status(404).json({ msg: "Order not found" });

    order.status = status;
    await order.save({ validateBeforeSave: false });

    const io = req.app.get("io");
    io.to(String(username)).emit("orderStatusUpdated", order);

    res.json({ msg: "Status updated", order });
  } catch (err) {
    console.error("updateOrderStatus error:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
};
