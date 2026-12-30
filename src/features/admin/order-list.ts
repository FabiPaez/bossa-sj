import type { AdminOrder } from "./types";

export type AdminOrderFilters = {
  query: string;
  status: "ALL" | AdminOrder["order_status"];
  payment: "ALL" | AdminOrder["payment_status"];
};

export function filterAdminOrders(orders: AdminOrder[], filters: AdminOrderFilters) {
  const query = filters.query.trim().toLocaleLowerCase("es-AR");
  return orders.filter((order) =>
    (!query || `${order.order_number} ${order.guest_name}`.toLocaleLowerCase("es-AR").includes(query)) &&
    (filters.status === "ALL" || order.order_status === filters.status) &&
    (filters.payment === "ALL" || order.payment_status === filters.payment),
  ).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at) || b.order_number - a.order_number);
}
