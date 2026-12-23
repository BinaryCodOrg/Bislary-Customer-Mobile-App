import { apiClient } from "./apiClient";

export const referralApi = {
  async applyReferralCode(referralCode) {
    const response = await apiClient.post("/referrals/apply", {
      referralCode: String(referralCode).trim(),
    });
    return response.data;
  },

  async getMyReferrals() {
    const response = await apiClient.get("/referrals/me");
    return response.data;
  },
};