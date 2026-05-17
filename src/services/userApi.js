import { apiClient } from "./apiClient";

export const userApi = {
  async getProfile() {
    const response = await apiClient.get("/users/me");
    return response.data;
  },
  async getLoyaltySummary() {
    const response = await apiClient.get("/loyalty/summary");
    return response.data;
  },
  async getNotifications() {
    const response = await apiClient.get("/notifications");
    return response.data;
  },
  async scanQr() {
    const response = await apiClient.post("/loyalty/scan");
    return response.data;
  },
};
