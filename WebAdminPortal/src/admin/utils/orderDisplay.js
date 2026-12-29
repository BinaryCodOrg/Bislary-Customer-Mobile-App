import { vendor } from "../branding/vendor";

export function isWalkInOrder(order) {
  const address = String(order?.address || "").toLowerCase();
  const name = String(order?.customerName || "").toLowerCase();
  return address.includes("walk-in") || name.includes("walk-in");
}

export function isDeliveryQueueOrder(order) {
  if (isWalkInOrder(order)) return false;
  return ["pending", "in_transit"].includes(order?.status);
}

export function customerPrimaryLabel(order) {
  if (isWalkInOrder(order)) return "Walk-in";
  return String(order?.customerName || "").trim() || "Customer";
}

export function customerPhoneLine(order) {
  if (isWalkInOrder(order)) return "";
  return String(order?.customerPhone || "").trim();
}

/** @deprecated use customerPrimaryLabel */
export function customerDisplayName(order) {
  return customerPrimaryLabel(order);
}

export function orderAddressLine(order) {
  if (isWalkInOrder(order)) {
    return String(order?.address || "Shop counter").trim();
  }
  return String(order?.address || "").trim() || "Address not provided";
}

/** @deprecated use customerDisplayName for list titles */
export function saleTitle(order) {
  return customerDisplayName(order);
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

export { vendor };