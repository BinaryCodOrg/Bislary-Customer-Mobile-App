export const vendor = {
  name: "HydroLink",
  todayLabel: "Today",
  shopCustomer: "Walk-in",
  products: {
    refill: {
      id: "refill",
      label: "Refill",
      detail: "19L · sold on shop",
      size: "19L",
    },
    newBottle: {
      id: "new-bottle",
      label: "New Bottle",
      detail: "19L + bottle · on shop",
      size: "19L + bottle",
    },
  },
};

export function saleKind(order) {
  return order?.orderType === "new" ? "new-bottle" : "refill";
}

export function productByKind(kind) {
  return kind === "new-bottle" ? vendor.products.newBottle : vendor.products.refill;
}