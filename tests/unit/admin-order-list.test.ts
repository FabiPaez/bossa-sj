import { describe, expect, it } from "vitest";
import { filterAdminOrders } from "../../src/features/admin/order-list";
import type { AdminOrder } from "../../src/features/admin/types";

const orders = [
  { id: "1", order_number: 10, guest_name: "Ana", created_at: "2026-01-01", order_status: "PENDING", payment_status: "PENDING" },
  { id: "2", order_number: 11, guest_name: "Luis", created_at: "2026-01-02", order_status: "CONFIRMED", payment_status: "PAID" },
] as AdminOrder[];
const filters = { query: "", status: "ALL", payment: "ALL" } as const;

describe("listado comercial de pedidos", () => {
  it("ordena por fecha sin modificar el original", () => {
    expect(filterAdminOrders(orders, filters).map((order) => order.id)).toEqual(["2", "1"]);
    expect(orders[0].id).toBe("1");
  });
  it("busca por número o nombre y combina estados", () => {
    expect(filterAdminOrders(orders, { ...filters, query: " LUIS " }).map((order) => order.id)).toEqual(["2"]);
    expect(filterAdminOrders(orders, { ...filters, query: "10", status: "PENDING", payment: "PENDING" })).toHaveLength(1);
    expect(filterAdminOrders(orders, { ...filters, status: "PENDING", payment: "PAID" })).toEqual([]);
  });
});
