export function canCancelOrder(order) {
  if (!order) {
    return false;
  }
  if (typeof order.canCancel === 'boolean') {
    return order.canCancel;
  }
  return order.status === 'confirmed';
}