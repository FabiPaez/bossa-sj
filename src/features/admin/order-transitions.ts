import type { OrderSummary } from "@/features/customer/types";

type Status = OrderSummary["order_status"];
const next: Record<Status, Status[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY_TO_SHIP", "CANCELLED"],
  READY_TO_SHIP: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};
export function nextOrderStatuses(status: Status): Status[] {
  return [...next[status]];
}
