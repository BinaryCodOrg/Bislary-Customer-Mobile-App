import { mockDelay } from './apiClient';
import { mockLoyalty, mockProfile, mockNotifications } from '../utils/mockData';

export const userApi = {
  async getProfile() {
    return mockDelay(mockProfile);
  },
  async getLoyaltySummary() {
    return mockDelay(mockLoyalty);
  },
  async getNotifications() {
    return mockDelay(mockNotifications);
  },
};
