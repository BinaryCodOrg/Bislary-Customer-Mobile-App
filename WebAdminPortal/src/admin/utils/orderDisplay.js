import { vendor } from "../branding/vendor";

export function isWalkInOrder(order) {
  const address = String(order?.address || "").toLowerCase();
  const name = String(order?.customerName || "").toLowerCase();
  return address.includes("walk-in") || name.includes("walk-in");
}

export function saleTitle(order) {
  if (isWalkInOrder(order)) return "Walk-in";
  const address = String(order?.address || "").trim();
  if (address && address.length <= 32) return address.split(",")[0];
  if (order?.customerName) return order.customerName;
  return address.slice(0, 24) || "Customer";
}

export function formatSaleTime(value) {
  const raw = value ? new Date(value) : null;
  if (!raw || Number.isNaN(raw.getTime())) return "";
  return raw.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function orderMatchesSearch(order, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return `${order.address || ""} ${order.customerName || ""} ${order.customerPhone || ""}`
    .toLowerCase()
    .includes(q);
}

export function deliveryHouseLabel(order) {
  if (isWalkInOrder(order)) return order.ageLabel || "—";
  return saleTitle(order);
}

export { vendor };