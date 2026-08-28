import { apiClient } from "./apiClient";

export const authApi = {
  async requestOtp(email, phone) {
    
    const response = await apiClient.post("/auth/otp/request", { email, phone });
    return response.data;
  },
  async verifyOtp(email, phone, otp) {
    const response = await apiClient.post("/auth/otp/verify", { email, phone, otp });
    return response.data;
  },
  async logout() {
    const response = await apiClient.post("/auth/logout");
    return response.data;
  },
};
