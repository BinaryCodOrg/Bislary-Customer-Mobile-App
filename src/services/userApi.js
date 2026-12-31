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
  async markAllNotificationsRead() {
    const response = await apiClient.patch("/notifications/read-all");
    return response.data;
  },
  async scanQr() {
    const response = await apiClient.post("/loyalty/scan");
    return response.data;
  },
  async updateProfile(obj) {
    const response = await apiClient.patch("/users", obj);
    return response.data;
  },
  async registerPushToken(token) {
    await apiClient.post("/users/push-token", { token });
  },
};
