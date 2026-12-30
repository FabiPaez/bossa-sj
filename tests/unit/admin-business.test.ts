import { describe, expect, it } from "vitest";
import { nextOrderStatuses } from "../../src/features/admin/order-transitions";
import { productEditSchema, categoryEditSchema } from "../../src/features/admin/validation";
import { dashboardMetrics, stockAlerts } from "../../src/features/admin/dashboard";
import type { AdminOrder, AdminProduct } from "../../src/features/admin/types";

describe("gestión comercial", () => {
  it("ordena las alertas de productos publicados sin modificar el listado", () => {
    const products = [
      { name: "B", status: "PUBLISHED", stock_quantity: 3 },
      { name: "A", status: "PUBLISHED", stock_quantity: 3 },
      { name: "Agotado", status: "PUBLISHED", stock_quantity: 0 },
      { name: "Borrador", status: "DRAFT", stock_quantity: 0 },
      { name: "Disponible", status: "PUBLISHED", stock_quantity: 6 },
    ] as AdminProduct[];
    expect(stockAlerts(products).map((product) => product.name)).toEqual(["Agotado", "A", "B"]);
    expect(products[0].name).toBe("B");
    expect(stockAlerts(products, 0)).toHaveLength(1);
  });
  it("limita las transiciones de pedidos", () => {
    expect(nextOrderStatuses("PENDING")).toEqual(["CONFIRMED", "CANCELLED"]);
    expect(nextOrderStatuses("SHIPPED")).toEqual(["DELIVERED"]);
    expect(nextOrderStatuses("CANCELLED")).toEqual([]);
  });
  it("exige imágenes al publicar y stock no negativo", () => {
    const product = {
      sku: "B-1", name: "Cartera", slug: "cartera", description: "", price: 100,
      compare_at_price: null, category_id: "550e8400-e29b-41d4-a716-446655440000",
      stock_quantity: 1, is_featured: false, status: "PUBLISHED", product_images: [],
    };
    expect(productEditSchema.safeParse(product).success).toBe(false);
    expect(productEditSchema.safeParse({ ...product, status: "DRAFT", stock_quantity: -1 }).success).toBe(false);
    expect(productEditSchema.safeParse({ ...product, status: "DRAFT" }).success).toBe(true);
  });
  it("valida categorías", () => {
    expect(categoryEditSchema.safeParse({ name: "Carteras", slug: "carteras", description: "",
      image_url: "", parent_id: null, is_active: true, sort_order: 1 }).success).toBe(true);
  });
  it("separa importes pagados de pedidos solicitados", () => {
    const orders = [
      { order_status: "PENDING", payment_status: "PENDING", total: 100 },
      { order_status: "CONFIRMED", payment_status: "PAID", total: 200 },
      { order_status: "CANCELLED", payment_status: "PENDING", total: 300 },
    ] as AdminOrder[];
    const products = [
      { status: "PUBLISHED", stock_quantity: 0 }, { status: "PUBLISHED", stock_quantity: 3 },
    ] as AdminProduct[];
    expect(dashboardMetrics(orders, products)).toMatchObject({
      orders: 3, requested: 300, paid: 200, published: 2, soldOut: 1, lowStock: 1,
    });
  });
});
