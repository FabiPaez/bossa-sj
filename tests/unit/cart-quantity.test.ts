import { beforeEach, describe, expect, it } from "vitest";
import { useCart } from "../../src/features/cart/store";
import type { Product } from "../../src/features/catalog/types";

const product: Product = {
  id: "1", sku: "C1", name: "Cartera", slug: "cartera", description: "",
  price: 100, compare_at_price: null, category_id: "1", stock_quantity: 3,
  is_featured: false, created_at: "2026-01-01", product_images: [],
};

describe("cantidad al agregar", () => {
  beforeEach(() => useCart.setState({ items: [] }));

  it("agrega la cantidad elegida y respeta el stock restante", () => {
    useCart.getState().add(product, 2);
    useCart.getState().add(product, 2);
    expect(useCart.getState().items[0].quantity).toBe(3);
  });

  it("ignora productos agotados y normaliza cantidades", () => {
    useCart.getState().add({ ...product, stock_quantity: 0 }, 2);
    expect(useCart.getState().items).toHaveLength(0);
    useCart.getState().add(product, 2.8);
    expect(useCart.getState().items[0].quantity).toBe(2);
  });
});
