import type { AdminOrder, AdminProduct } from "./types";

export function stockAlerts(products: AdminProduct[], threshold = 5) {
  return products
    .filter((product) => product.status === "PUBLISHED" && product.stock_quantity >= 0 && product.stock_quantity <= threshold)
    .sort((a, b) => a.stock_quantity - b.stock_quantity || a.name.localeCompare(b.name, "es-AR"));
}

export function dashboardMetrics(orders: AdminOrder[], products: AdminProduct[], lowStock = 5) {
  return {
    orders: orders.length,
    pending: orders.filter((order) => order.order_status === "PENDING").length,
    confirmed: orders.filter((order) => order.order_status === "CONFIRMED").length,
    requested: orders.filter((order) => order.order_status !== "CANCELLED").reduce((sum, order) => sum + order.total, 0),
    paid: orders.filter((order) => order.payment_status === "PAID").reduce((sum, order) => sum + order.total, 0),
    published: products.filter((product) => product.status === "PUBLISHED").length,
    soldOut: products.filter((product) => product.status === "PUBLISHED" && product.stock_quantity === 0).length,
    lowStock: products.filter((product) => product.status === "PUBLISHED" && product.stock_quantity > 0 && product.stock_quantity <= lowStock).length,
  };
}
