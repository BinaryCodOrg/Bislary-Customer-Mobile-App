import { mockDelay } from './apiClient';
import { mockTransactions } from '../utils/mockData';

export const transactionApi = {
  async getTransactions() {
    return mockDelay(mockTransactions);
  },
};
