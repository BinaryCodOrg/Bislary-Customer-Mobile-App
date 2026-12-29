import {
  BellOutlined,
  HomeOutlined,
  LogoutOutlined,
  PlusOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { Alert, Button, Input, Select, Spin, Tag, Typography, message } from "antd";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { LogoMark } from "./BrandLogo";
import { adminApi, clearAdminSession, getAdminSession } from "./adminApi";
import "./AdminDashboard.css";

const { Text, Title } = Typography;

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "in_transit", label: "In transit" },
  { value: "delivered", label: "Complete" },
  { value: "cancelled", label: "Cancelled" },
];

const STATUS_COLORS = {
  pending: "orange",
  in_transit: "blue",
  delivered: "green",
  cancelled: "red",
};

function formatRs(value) {
  return `Rs ${Number(value || 0).toLocaleString("en-PK")}`;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      const [summary, orderRows] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getOrders("all"),
      ]);
      setDashboard(summary);
      setOrders(orderRows);
    } catch (error) {
      message.error(error.response?.data?.message || "Failed to load dashboard");
      if (error.response?.status === 401) {
        clearAdminSession();
        navigate("/login", { replace: true });
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const closeStream = adminApi.openEventStream((event) => {
      if (event.type === "order.created") {
        setOrders((current) => {
          const exists = current.some((row) => row.id === event.payload.id);
          if (exists) return current;
          return [event.payload, ...current];
        });
        loadAll();
        message.info("New mobile order received");
      }
      if (event.type === "order.updated") {
        setOrders((current) =>
          current.map((row) => (row.id === event.payload.id ? event.payload : row)),
        );
        loadAll();
      }
    });
    return closeStream;
  }, [loadAll]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (order) =>
        order.address?.toLowerCase().includes(q) ||
        order.customerName?.toLowerCase().includes(q) ||
        order.customerPhone?.toLowerCase().includes(q),
    );
  }, [orders, search]);

  const deliveryRows = filteredOrders.filter((o) =>
    ["pending", "in_transit"].includes(o.status),
  );

  const onStatusChange = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      const result = await adminApi.updateOrderStatus(orderId, status);
      setOrders((current) =>
        current.map((row) => (row.id === orderId ? result.order : row)),
      );
      await loadAll();
      if (status === "delivered") {
        message.success("Order completed — loyalty points sent to customer app");
      } else {
        message.success("Order status updated");
      }
    } catch (error) {
      message.error(error.response?.data?.message || "Status update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  const logout = () => {
    clearAdminSession();
    navigate("/login", { replace: true });
  };

  if (!getAdminSession()?.token) {
    return <Navigate to="/login" replace />;
  }

  if (loading && !dashboard) {
    return (
      <div className="admin-dashboard-loading">
        <Spin size="large" />
      </div>
    );
  }

  const maxBottles = Math.max(
    ...(dashboard?.bottlesSoldSeries?.map((d) => d.bottles) || [1]),
    1,
  );

  const revenueDelta = dashboard?.revenueDeltaPct ?? 0;

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <LogoMark className="admin-sidebar-logo" />
        <button type="button" className="admin-side-btn active" title="Dashboard">
          <HomeOutlined />
        </button>
        <button type="button" className="admin-side-btn" title="Orders">
          <ShoppingCartOutlined />
        </button>
        <button type="button" className="admin-side-btn" title="Wallet">
          <WalletOutlined />
        </button>
        <div className="admin-side-spacer" />
        <button type="button" className="admin-side-btn" title="Settings">
          <SettingOutlined />
        </button>
        <button type="button" className="admin-side-btn" onClick={logout} title="Logout">
          <LogoutOutlined />
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-brand">
            <LogoMark className="admin-topbar-logo" />
            <div>
            <Title level={3} className="admin-brand">
              HydroLink Today
            </Title>
            <Text type="secondary">
              {new Date()
                .toLocaleDateString("en-GB", {
                  weekday: "short",
                  day: "2-digit",
                  month: "short",
                })
                .toUpperCase()}
            </Text>
            </div>
          </div>
          <Input
            className="admin-search"
            placeholder="Search house no. or customer..."
            prefix={<span className="admin-search-hint">Ctrl K</span>}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button type="primary" size="large" icon={<PlusOutlined />} className="admin-new-order">
            New order
          </Button>
        </header>

        <section className="admin-grid admin-kpis">
          <article className="admin-card admin-kpi-main">
            <Text type="secondary">Today&apos;s revenue</Text>
            <Title level={2}>{formatRs(dashboard?.todayRevenueRs)}</Title>
            <Text type={revenueDelta >= 0 ? "success" : "danger"}>
              {revenueDelta}% vs yesterday
            </Text>
            <div className="admin-kpi-row">
              <span>Bottles: {dashboard?.todayBottles ?? 0}</span>
              <span>Expenses: {formatRs(dashboard?.todayExpensesRs)}</span>
              <span>Today&apos;s sale: {formatRs(dashboard?.todayRevenueRs)}</span>
            </div>
          </article>

          <article className="admin-card admin-quick admin-quick-blue">
            <div className="admin-quick-head">
              <span>Refill</span>
              <Tag>1 click</Tag>
            </div>
            <Text>19L · sold on shop</Text>
            <Title level={3}>{formatRs(dashboard?.pricing?.refillRs)}</Title>
          </article>

          <article className="admin-card admin-quick admin-quick-teal">
            <div className="admin-quick-head">
              <span>New Bottle</span>
              <Tag color="cyan">1 click</Tag>
            </div>
            <Text>19L + bottle · on shop</Text>
            <Title level={3}>{formatRs(dashboard?.pricing?.newBottleRs)}</Title>
          </article>

          <article className="admin-card admin-delivery-banner">
            <div>
              <Text strong>Delivery order</Text>
              <div className="admin-muted">House no., bottles, rider &amp; payment in one step</div>
            </div>
            <Button type="link">Open →</Button>
          </article>
        </section>

        <section className="admin-grid admin-analytics">
          <article className="admin-card admin-chart-card">
            <div className="admin-card-head">
              <Title level={5}>Bottles sold</Title>
              <div className="admin-chart-tabs">
                <Tag color="blue">7D</Tag>
                <Tag>30D</Tag>
                <Tag>12M</Tag>
              </div>
            </div>
            <div className="admin-line-chart">
              {dashboard?.bottlesSoldSeries?.map((point) => {
                const day = new Date(point.date).toLocaleDateString("en-GB", {
                  weekday: "short",
                });
                const height = `${Math.max(8, (point.bottles / maxBottles) * 100)}%`;
                return (
                  <div key={point.date} className="admin-line-col">
                    <div className="admin-line-bar" style={{ height }} title={`${point.bottles} bottles`} />
                    <span>{day}</span>
                  </div>
                );
              })}
            </div>
          </article>

          <article className="admin-card admin-donut-card">
            <Title level={5}>Sales mix</Title>
            <div
              className="admin-donut"
              style={{
                background: `conic-gradient(#00aeef 0 ${dashboard?.salesMix?.refillPct || 0}%, #dfe8ef ${dashboard?.salesMix?.refillPct || 0}% ${(dashboard?.salesMix?.refillPct || 0) + (dashboard?.salesMix?.newBottlePct || 0)}%, #48c9b0 0)`,
              }}
            >
              <div className="admin-donut-hole">
                {dashboard?.salesMix?.refillPct ?? 0}% refill
              </div>
            </div>
            <div className="admin-mix-legend">
              <span>Refill {dashboard?.salesMix?.refillBottles ?? 0}</span>
              <span>New {dashboard?.salesMix?.newBottles ?? 0}</span>
            </div>
          </article>
        </section>

        <section className="admin-grid admin-bottom">
          <article className="admin-card">
            <Title level={5}>Live sales</Title>
            <Tag color="green" icon={<BellOutlined />}>
              Live
            </Tag>
            <p className="admin-muted">
              {filteredOrders.length
                ? `${filteredOrders.length} orders in current view`
                : "No sales for this search yet."}
            </p>
          </article>

          <article className="admin-card admin-deliveries-card">
            <div className="admin-card-head">
              <Title level={5}>Deliveries</Title>
              <Tag>
                {dashboard?.deliveredToday ?? 0} / {dashboard?.deliveryTarget ?? 0} done
              </Tag>
            </div>
            <div className="admin-delivery-list">
              {deliveryRows.length === 0 ? (
                <Alert type="info" showIcon message="No pending deliveries right now." />
              ) : (
                deliveryRows.map((order) => (
                  <div key={order.id} className="admin-delivery-row">
                    <label className="admin-row-check">
                      <input type="checkbox" readOnly checked={false} />
                    </label>
                    <div className="admin-delivery-main">
                      <Text strong>
                        {order.ageLabel} · {order.quantity} · 19L
                      </Text>
                      <div className="admin-muted">
                        {order.customerName} · {order.address}
                      </div>
                    </div>
                    <div className="admin-delivery-actions">
                      <Tag color={STATUS_COLORS[order.status] || "default"}>
                        {order.status === "pending" ? "Pending" : "In transit"}
                      </Tag>
                      <Select
                        size="small"
                        value={order.status}
                        style={{ minWidth: 130 }}
                        loading={updatingId === order.id}
                        onChange={(value) => onStatusChange(order.id, value)}
                        options={STATUS_OPTIONS}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </article>

          <article className="admin-card">
            <Title level={5}>Expenses</Title>
            <Title level={3}>{formatRs(dashboard?.todayExpensesRs)}</Title>
            <Button type="dashed">+ Add expense</Button>
          </article>
        </section>
      </main>
    </div>
  );
}