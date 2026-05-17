import { apiClient } from "./apiClient";

export const authApi = {
  async requestOtp(phone) {
    const response = await apiClient.post("/auth/otp/request", { phone });
    return response.data;
  },
  async verifyOtp(phone, otp) {
    const response = await apiClient.post("/auth/otp/verify", { phone, otp });
    return response.data;
  },
  async logout() {
    const response = await apiClient.post("/auth/logout");
    return response.data;
  },
};
