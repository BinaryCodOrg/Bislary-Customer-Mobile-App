import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:4000/api";

const client = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("hydralink_admin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const adminApi = {
  async login(email, password) {
    const { data } = await client.post("/admin/auth/login", { email, password });
    return data;
  },
  async verifyOtp(challengeId, otp) {
    const { data } = await client.post("/admin/auth/verify-otp", {
      challengeId,
      otp,
    });
    return data;
  },
  async getDashboard() {
    const { data } = await client.get("/admin/dashboard");
    return data;
  },
  async getShopPricing() {
    const { data } = await client.get("/admin/pricing");
    return data.pricing;
  },
  async updateShopPricing(payload) {
    const { data } = await client.patch("/admin/pricing", payload);
    return data;
  },
  async getOrders(status = "all", limit = 300) {
    const { data } = await client.get("/admin/orders", { params: { status, limit } });
    return data;
  },
  async recordShopSale(kind, quantity = 1) {
    const { data } = await client.post("/admin/shop-sales", { kind, quantity });
    return data;
  },
  async createCounterOrder(payload) {
    const { data } = await client.post("/admin/orders/counter", payload);
    return data;
  },
  async getExpensesToday() {
    try {
      const { data } = await client.get("/admin/expenses", { params: { today: "1" } });
      return Array.isArray(data) ? data : [];
    } catch (error) {
      if (error.response?.status === 404) {
        return [];
      }
      throw error;
    }
  },
  async getExpensesForChart() {
    const { data } = await client.get("/admin/expenses");
    return Array.isArray(data) ? data : [];
  },
  async addExpense(name, amount) {
    const { data } = await client.post("/admin/expenses", { name, amount });
    return data;
  },
  async updateOrderStatus(orderId, status) {
    const { data } = await client.patch(`/admin/orders/${orderId}/status`, {
      status,
    });
    return data;
  },
  openEventStream(onEvent) {
    const token = localStorage.getItem("hydralink_admin_token");
    if (!token) {
      return () => {};
    }
    const url = `${API_BASE}/admin/events/stream?token=${encodeURIComponent(token)}`;
    const source = new EventSource(url);

    source.onmessage = (message) => {
      try {
        const parsed = JSON.parse(message.data);
        onEvent(parsed);
      } catch {
        // ignore malformed events
      }
    };

    return () => source.close();
  },
};

export function setAdminSession(token, admin) {
  localStorage.setItem("hydralink_admin_token", token);
  localStorage.setItem("hydralink_admin_user", JSON.stringify(admin));
}

export function clearAdminSession() {
  localStorage.removeItem("hydralink_admin_token");
  localStorage.removeItem("hydralink_admin_user");
}

export function getAdminSession() {
  const token = localStorage.getItem("hydralink_admin_token");
  const raw = localStorage.getItem("hydralink_admin_user");
  if (!token || !raw) {
    return null;
  }
  try {
    return { token, admin: JSON.parse(raw) };
  } catch {
    return null;
  }
}