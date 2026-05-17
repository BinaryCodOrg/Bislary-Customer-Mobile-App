import { apiClient } from "./apiClient";

export const rewardsApi = {
  async getRewards() {
    const response = await apiClient.get("/rewards");
    return response.data;
  },
  async redeemReward(rewardId) {
    const response = await apiClient.post(`/rewards/${rewardId}/redeem`);
    return response.data;
  },
};
