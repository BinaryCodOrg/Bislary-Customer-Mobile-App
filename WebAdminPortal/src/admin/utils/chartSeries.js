function dayKey(value) {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function monthKey(value) {
  return dayKey(value).slice(0, 7);
}

function utcToday() {
  return new Date().toISOString().slice(0, 10);
}

function shiftDays(isoDate, days) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function weekStart(isoDate) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  const day = date.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setUTCDate(date.getUTCDate() + diff);
  return date.toISOString().slice(0, 10);
}

function buildChartBuckets(range) {
  const today = utcToday();
  const buckets = [];

  if (range === "7D") {
    const start = weekStart(today);
    for (let index = 0; index < 7; index += 1) {
      const key = shiftDays(start, index);
      const label = new Date(`${key}T00:00:00Z`).toLocaleDateString("en-US", {
        weekday: "short",
        timeZone: "UTC",
      });
      buckets.push({ key, label });
    }
  } else if (range === "30D") {
    for (let index = 29; index >= 0; index -= 1) {
      const key = shiftDays(today, -index);
      buckets.push({ key, label: String(Number(key.slice(8))) });
    }
  } else {
    const now = new Date();
    for (let index = 11; index >= 0; index -= 1) {
      const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - index, 1));
      const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
      buckets.push({
        key,
        label: date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
      });
    }
  }

  return buckets;
}

export function buildBottleSeries(orders, range) {
  const buckets = buildChartBuckets(range);
  const totals = Object.fromEntries(buckets.map((bucket) => [bucket.key, 0]));
  (orders || []).forEach((order) => {
    if (order.status === "cancelled") return;
    const key = range === "12M" ? monthKey(order.createdAt) : dayKey(order.createdAt);
    if (key in totals) totals[key] += Number(order.quantity) || 0;
  });

  return buckets.map((bucket) => ({ label: bucket.label, value: totals[bucket.key] }));
}

export function buildExpenseSeries(expenses, range) {
  const buckets = buildChartBuckets(range);
  const totals = Object.fromEntries(buckets.map((bucket) => [bucket.key, 0]));
  (expenses || []).forEach((row) => {
    const key = range === "12M" ? monthKey(row.createdAt) : dayKey(row.createdAt);
    if (key in totals) totals[key] += Number(row.amount) || 0;
  });

  return buckets.map((bucket) => ({ label: bucket.label, value: totals[bucket.key] }));
}

export const chartRangeCopy = {
  "7D": "Last 7 days",
  "30D": "Last 30 days",
  "12M": "Last 12 months",
};

export function isToday(iso) {
  return dayKey(iso) === utcToday();
}