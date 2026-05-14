import { mockDelay } from './apiClient';
import { mockRewards } from '../utils/mockData';

export const rewardsApi = {
  async getRewards() {
    return mockDelay(mockRewards);
  },
  async redeemReward(rewardId) {
    return mockDelay({
      success: true,
      rewardId,
      message: 'Reward redeemed successfully.',
    });
  },
};
