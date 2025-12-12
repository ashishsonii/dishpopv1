import axios from "axios";

const API = "http://localhost:5001/api/v1";

/* ============================
   GET ALL ORDERS (Restaurant Side)
   /restaurants/:username/orders
=============================== */
export const getRestaurantOrders = async (username) => {
  return axios.get(`${API}/restaurants/${username}/orders`, {
    withCredentials: true
  });
};

/* ============================
   UPDATE ORDER STATUS
   /restaurants/:username/orders/:orderId
=============================== */
export const updateOrderStatus = async (username, orderId, status) => {
  return axios.patch(
    `${API}/restaurants/${username}/orders/${orderId}`,
    { status },
    { withCredentials: true }
  );
};
