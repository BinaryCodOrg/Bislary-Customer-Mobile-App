import {
  ClockCircleOutlined,
  LogoutOutlined,
  PlusOutlined,
  SearchOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
  TagsOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Spin, message } from "antd";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { LogoMark } from "./BrandLogo";
import DeliveryOrderModal from "./DeliveryOrderModal";
import { adminApi, clearAdminSession, getAdminSession } from "./adminApi";
import BottlesChart from "./components/BottlesChart";
import DeliveryStatusControl from "./components/DeliveryStatusControl";
import ShopPricingModal from "./ShopPricingModal";
import { productByKind, saleKind, vendor } from "./branding/vendor";
import {
  buildBottleSeries,
  buildExpenseSeries,
  chartRangeCopy,
  isToday,
} from "./utils/chartSeries";
import OrderCustomerCopy from "./components/OrderCustomerCopy";
import {
  formatSaleTime,
  isDeliveryQueueOrder,
  isWalkInOrder,
  orderMatchesSearch,
} from "./utils/orderDisplay";
import "./AdminDashboard.css";

const CHART_RANGES = ["7D", "30D", "12M"];

function formatRs(value) {
  return `Rs ${Number(value || 0).toLocaleString("en-PK")}`;
}

function adminInitials(admin) {
  const source = admin?.name || admin?.email || "A";
  const parts = source.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const session = getAdminSession();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [orders, setOrders] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [chartExpenses, setChartExpenses] = useState([]);
  const [search, setSearch] = useState("");
  const [chartRange, setChartRange] = useState("7D");
  const [updatingId, setUpdatingId] = useState(null);
  const [busyProduct, setBusyProduct] = useState("");
  const [composer, setComposer] = useState(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [addingExpense, setAddingExpense] = useState(false);
  const [expenseName, setExpenseName] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [pricingOpen, setPricingOpen] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [summary, orderRows, expenseRows] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getOrders("all"),
        adminApi.getExpensesForChart(),
      ]);
      setDashboard(summary);
      setOrders(orderRows);
      setChartExpenses(expenseRows);
      setExpenses(Array.isArray(summary?.todayExpenses) ? summary.todayExpenses : []);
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
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("today-search")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const refreshOrders = useCallback(async () => {
    try {
      const orderRows = await adminApi.getOrders("all");
      console.log(orderRows);
      setOrders(orderRows);
    } catch {
      // keep current list on transient failures
    }
  }, []);

  useEffect(() => {
    const closeStream = adminApi.openEventStream((event) => {
      if (event.type === "order.created") {
        setOrders((current) => {
          const exists = current.some((row) => row.id === event.payload.id);
          if (exists) return current;
          return [event.payload, ...current];
        });
        void refreshOrders();
        loadAll();
        message.info("New order received");
      }
      if (event.type === "order.updated") {
        const payload = event.payload;
        if (payload?.status === "cancelled") {
          setOrders((current) => current.filter((row) => row.id !== payload.id));
          message.info("Order cancelled by customer");
        } else {
          setOrders((current) => {
            const index = current.findIndex((row) => row.id === payload.id);
            if (index === -1) return [payload, ...current];
            const next = [...current];
            next[index] = payload;
            return next;
          });
        }
        void refreshOrders();
        loadAll();
      }
    });
    return closeStream;
  }, [loadAll, refreshOrders]);

  useEffect(() => {
    const poll = setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshOrders();
      }
    }, 20000);
    return () => clearInterval(poll);
  }, [refreshOrders]);

  const activeOrders = useMemo(
    () => orders.filter((order) => order.status !== "cancelled"),
    [orders],
  );

  const chartSeries = useMemo(
    () => buildBottleSeries(activeOrders, chartRange),
    [activeOrders, chartRange],
  );
  const expenseChartSeries = useMemo(
    () => buildExpenseSeries(chartExpenses, chartRange),
    [chartExpenses, chartRange],
  );
  const seriesTotal = chartSeries.reduce((sum, point) => sum + point.value, 0);
  const expenseSeriesTotal = expenseChartSeries.reduce((sum, point) => sum + point.value, 0);

  const todayOrders = useMemo(
    () => activeOrders.filter((order) => isToday(order.createdAt)),
    [activeOrders],
  );

  const refillCount = todayOrders
    .filter((order) => saleKind(order) === "refill")
    .reduce((sum, order) => sum + (Number(order.quantity) || 0), 0);
  const bottleCount = todayOrders
    .filter((order) => saleKind(order) === "new-bottle")
    .reduce((sum, order) => sum + (Number(order.quantity) || 0), 0);
  const mixTotal = refillCount + bottleCount;
  const refillShare = mixTotal ? Math.round((refillCount / mixTotal) * 100) : dashboard?.salesMix?.refillPct ?? 0;

  const deliveries = useMemo(
    () =>
      activeOrders
        .filter((order) => isDeliveryQueueOrder(order))
        .filter((order) => orderMatchesSearch(order, search))
        .sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 12),
    [activeOrders, search],
  );

  const liveSales = useMemo(
    () =>
      todayOrders
        .filter((order) => !isDeliveryQueueOrder(order))
        .filter((order) => orderMatchesSearch(order, search))
        .slice(0, 8),
    [todayOrders, search],
  );

  const deliveriesInQueue = deliveries.length;

  const todayExpenses = useMemo(
    () =>
      expenses.filter((item) => {
        if (!isToday(item.createdAt)) return false;
        if (!search.trim()) return true;
        return String(item.name || "").toLowerCase().includes(search.trim().toLowerCase());
      }),
    [expenses, search],
  );

  const maxExpense = Math.max(...todayExpenses.map((item) => Number(item.amount) || 0), 1);
  const expenseTotal = dashboard?.todayExpensesRs ?? 0;
  const revenueDelta = dashboard?.revenueDeltaPct ?? 0;

  const recordSale = async (kind) => {
    setBusyProduct(kind);
    try {
      const result = await adminApi.recordShopSale(kind, 1);
      setOrders((current) => [result.order, ...current]);
      await loadAll();
      message.success(`${kind === "new" ? "New bottle" : "Refill"} sale saved`);
    } catch (error) {
      message.error(error.response?.data?.message || "Could not save sale");
    } finally {
      setBusyProduct("");
    }
  };

  const saveComposer = async (values) => {
    setSavingOrder(true);
    try {
      const result = await adminApi.createCounterOrder(values);
      setOrders((current) => [result.order, ...current]);
      await loadAll();
      message.success("Order saved");
      setComposer(null);
    } catch (error) {
      message.error(error.response?.data?.message || "Could not save order");
    } finally {
      setSavingOrder(false);
    }
  };

  const saveExpense = async () => {
    const amount = Number(expenseAmount);
    if (!expenseName.trim() || !amount) return;
    try {
      const result = await adminApi.addExpense(expenseName.trim(), amount);
      setExpenses((prev) => [result.expense, ...prev]);
      setChartExpenses((prev) => [result.expense, ...prev]);
      setExpenseName("");
      setExpenseAmount("");
      setAddingExpense(false);
      await loadAll();
      message.success("Expense added");
    } catch (error) {
      message.error(error.response?.data?.message || "Could not save expense");
    }
  };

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

  if (!session?.token) {
    return <Navigate to="/login" replace />;
  }

  if (loading && !dashboard) {
    return (
      <div className="admin-dashboard-loading">
        <Spin size="large" />
      </div>
    );
  }

  const now = new Date();
  const kicker = `${now.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase()} · ${now.getDate()} ${now
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase()}`;

  const onShopPricingUpdated = (pricing) => {
    setDashboard((current) =>
      current ? { ...current, pricing: { ...current.pricing, ...pricing } } : current,
    );
    loadAll();
  };

  return (
    <div className="admin-shell">
      <aside className="app-rail" aria-label="Main navigation">
        <button type="button" className="rail-logo" aria-label={vendor.name}>
          <LogoMark className="rail-logo-img" />
        </button>
        <nav className="rail-nav">
          <button type="button" className="rail-link active" title="Today">
            <ShoppingOutlined />
          </button>
          <button
            type="button"
            className="rail-link"
            title="New order"
            onClick={() => setComposer({ mode: "order" })}
          >
            <ShoppingCartOutlined />
          </button>
          <button
            type="button"
            className="rail-link"
            title="Shop pricing"
            onClick={() => setPricingOpen(true)}
          >
            <TagsOutlined />
          </button>
        </nav>
        <div className="rail-spacer" />
        <button type="button" className="rail-btn" onClick={logout} title="Logout">
          <LogoutOutlined />
        </button>
        <div className="rail-avatar" title={session.admin?.name || "Admin"}>
          {adminInitials(session.admin)}
        </div>
      </aside>

      <main className="admin-main">
        <header className="today-head">
          <div>
            <p className="kicker">{kicker}</p>
            <h1 className="today-title">
              {vendor.name} <span>{vendor.todayLabel}</span>
            </h1>
          </div>
          <div className="head-actions">
            <label className="search-box">
              <SearchOutlined />
              <input
                id="today-search"
                value={search}
                placeholder="Search house no. or customer..."
                onChange={(event) => setSearch(event.target.value)}
              />
              <span className="kbd">Ctrl K</span>
            </label>
            <button className="btn-brand" type="button" onClick={() => setComposer({ mode: "order" })}>
              <PlusOutlined /> New order
            </button>
          </div>
        </header>

        <section className="today-top">
          <article className="panel revenue-card">
            <p className="panel-label">Today&apos;s revenue</p>
            <div className="revenue-value num">{formatRs(dashboard?.todayRevenueRs)}</div>
            <div className={`delta ${revenueDelta > 0 ? "up" : revenueDelta < 0 ? "down" : ""}`}>
              {Math.abs(revenueDelta).toFixed(1)}% <span>vs yesterday</span>
            </div>
            <div className="stat-row">
              <div className="stat-chip">
                <small>Bottles</small>
                <strong className="num">{dashboard?.todayBottles ?? 0}</strong>
              </div>
              <div className="stat-chip bad">
                <small>Expenses</small>
                <strong className="num">{formatRs(expenseTotal)}</strong>
              </div>
              <div className="stat-chip">
                <small>Today&apos;s sale</small>
                <strong className="num">{formatRs(dashboard?.todayRevenueRs)}</strong>
              </div>
            </div>
          </article>

          <button
            type="button"
            className="product-card refill"
            disabled={busyProduct === "refill"}
            onClick={() => recordSale("refill")}
          >
            <div className="product-top">
              <span className="click-pill">1 click</span>
            </div>
            <h3>{vendor.products.refill.label}</h3>
            <p>{vendor.products.refill.detail}</p>
            <div className="product-price num">{formatRs(dashboard?.pricing?.refillRs)}</div>
          </button>

          <button
            type="button"
            className="product-card bottle"
            disabled={busyProduct === "new"}
            onClick={() => recordSale("new")}
          >
            <div className="product-top">
              <span className="click-pill">1 click</span>
            </div>
            <h3>{vendor.products.newBottle.label}</h3>
            <p>{vendor.products.newBottle.detail}</p>
            <div className="product-price num">{formatRs(dashboard?.pricing?.newBottleRs)}</div>
          </button>

          <button
            type="button"
            className="panel delivery-banner"
            onClick={() => setComposer({ mode: "delivery" })}
          >
            <span className="banner-icon">
              <ShoppingCartOutlined />
            </span>
            <span>
              <strong>Delivery order</strong>
              <small>House no., bottles, rider &amp; payment in one step</small>
            </span>
            <span className="banner-open">Open →</span>
          </button>
        </section>

        <section className="today-mid">
          <article className="panel">
            <div className="panel-head">
              <div>
                <h3>Sales &amp; expenses</h3>
                <p>
                  {chartRangeCopy[chartRange]} · {seriesTotal} bottles ·{" "}
                  <span className="expense-inline">{formatRs(expenseSeriesTotal)} expenses</span>
                </p>
              </div>
              <div className="range-pills">
                {CHART_RANGES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={chartRange === item ? "active" : ""}
                    onClick={() => setChartRange(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
            <BottlesChart series={chartSeries} expenseSeries={expenseChartSeries} />
          </article>

          <article className="panel mix-card">
            <div className="panel-head">
              <h3>Sales mix</h3>
            </div>
            <div className="mix-body">
              <div className="donut-wrap">
                <div
                  className="donut"
                  style={{
                    background: mixTotal
                      ? `conic-gradient(var(--brand) 0 ${refillShare}%, var(--accent-2) ${refillShare}% 100%)`
                      : "var(--donut-track)",
                  }}
                >
                  <div className="donut-hole">
                    <strong className="num">{refillShare}%</strong>
                    <span>refill</span>
                  </div>
                </div>
                <div className="mix-legend">
                  <span>
                    <i style={{ background: "var(--brand)" }} /> Refill
                  </span>
                  <span>
                    <i style={{ background: "var(--accent-2)" }} /> New bottle
                  </span>
                </div>
              </div>
              <div className="mix-counts num">
                <span>{refillCount}</span>
                <span>{bottleCount}</span>
              </div>
            </div>
          </article>
        </section>

        <section className="today-bottom">
          <article className="panel">
            <div className="list-head">
              <div>
                <h3>Live sales</h3>
                <p className="list-sub">Shop counter &amp; completed today</p>
              </div>
              <span className="live-pill">
                <i /> Live
              </span>
            </div>
            {liveSales.length === 0 && (
              <div className="empty-copy">
                No counter or completed sales yet. App orders appear under Deliveries until
                complete.
              </div>
            )}
            {liveSales.map((order) => {
              const kind = saleKind(order);
              const product = productByKind(kind);
              const walkIn = isWalkInOrder(order);
              return (
                <div className="sale-row" key={order.id}>
                  <span className={`sale-icon ${walkIn ? "walk" : "drop"}`}>
                    {walkIn ? <UserOutlined /> : <ShoppingOutlined />}
                  </span>
                  <OrderCustomerCopy
                    order={order}
                    meta={`${Number(order.quantity) || 0} · ${walkIn ? product.label : product.size} · ${formatSaleTime(order.createdAt)}`}
                  />
                  <span className="sale-amount num">{formatRs(order.revenueRs)}</span>
                </div>
              );
            })}
          </article>

          <article className="panel">
            <div className="list-head">
              <div>
                <h3>Deliveries</h3>
                <p className="list-sub">Mobile app orders — change status here</p>
              </div>
              <span className="list-meta">
                {dashboard?.deliveredToday ?? 0} done · {deliveriesInQueue} active
              </span>
            </div>
            {deliveries.length === 0 && (
              <div className="empty-copy">No app orders waiting for delivery.</div>
            )}
            {deliveries.map((order) => {
              const product = productByKind(saleKind(order));
              const pending = order.status === "pending";
              return (
                <div className="delivery-row" key={order.id}>
                  <span className="delivery-icon">
                    {pending ? <ClockCircleOutlined /> : <ShoppingOutlined />}
                  </span>
                  <OrderCustomerCopy
                    order={order}
                    meta={`${Number(order.quantity) || 0} · ${product.size}`}
                  />
                  <DeliveryStatusControl
                    status={order.status}
                    loading={updatingId === order.id}
                    onStatusChange={(value) => onStatusChange(order.id, value)}
                  />
                </div>
              );
            })}
          </article>

          <article className="panel">
            <div className="list-head">
              <h3>Expenses</h3>
              <span className="expense-head-actions">
                <span className="expense-total num">{formatRs(expenseTotal)}</span>
                <button
                  className="icon-btn"
                  type="button"
                  aria-label="Add expense"
                  onClick={() => setAddingExpense((value) => !value)}
                >
                  <PlusOutlined />
                </button>
              </span>
            </div>
            {addingExpense && (
              <div className="expense-form">
                <input
                  value={expenseName}
                  placeholder="Name"
                  onChange={(event) => setExpenseName(event.target.value)}
                />
                <input
                  value={expenseAmount}
                  placeholder="Amount"
                  inputMode="decimal"
                  onChange={(event) => setExpenseAmount(event.target.value)}
                />
                <button type="button" onClick={saveExpense}>
                  Add
                </button>
              </div>
            )}
            {todayExpenses.length === 0 && <div className="empty-copy">No expenses recorded today.</div>}
            {todayExpenses.map((item) => (
              <div className="expense-row" key={item.id}>
                <span className="expense-main">
                  <span className="expense-line">
                    <strong>{item.name}</strong>
                    <span className="num">{formatRs(item.amount)}</span>
                  </span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${((Number(item.amount) || 0) / maxExpense) * 100}%` }}
                    />
                  </div>
                </span>
              </div>
            ))}
          </article>
        </section>
      </main>

      <ShopPricingModal
        open={pricingOpen}
        onClose={() => setPricingOpen(false)}
        onUpdated={onShopPricingUpdated}
      />

      {composer ? (
        <DeliveryOrderModal
          open
          mode={composer.mode}
          saving={savingOrder}
          onClose={() => setComposer(null)}
          onSubmit={saveComposer}
        />
      ) : null}
    </div>
  );
}