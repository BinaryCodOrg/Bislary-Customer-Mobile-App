import { apiClient } from "./apiClient";

const DEFAULT_PRICING = { refillRs: 100, newBottleRs: 800 };

export const pricingApi = {
  async getShopPricing() {
    try {
      const { data } = await apiClient.get("/pricing");
      return data?.pricing || DEFAULT_PRICING;
    } catch {
      return DEFAULT_PRICING;
    }
  },
};

export function formatRs(amount) {
  return `Rs ${Number(amount || 0).toLocaleString("en-PK")}`;
}