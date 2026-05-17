import { apiClient } from "./apiClient";

export const transactionApi = {
  async getTransactions() {
    const response = await apiClient.get("/loyalty/transactions");
    return response.data;
  },
};
