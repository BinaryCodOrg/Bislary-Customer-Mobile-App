import { apiClient } from "./apiClient";

export const orderApi = {
  async createBottleOrder(payload) {
    const response = await apiClient.post("/orders/bottles", payload);
    return response.data;
  },
  async getRecentOrders() {
    const response = await apiClient.get("/orders/recent");
    return response.data;
  },
};
