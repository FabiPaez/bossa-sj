import { describe, expect, it } from "vitest";
import { filterAdminProducts } from "../../src/features/admin/product-list";
import type { AdminProduct } from "../../src/features/admin/types";

const products = [
  { id: "1", name: "Armazón", sku: "ARM-1", slug: "armazon", status: "PUBLISHED", category_id: "a" },
  { id: "2", name: "Cartera", sku: "CAR-2", slug: "cartera", status: "DRAFT", category_id: "b" },
] as AdminProduct[];
const filters = { query: "", status: "ALL", category: "" } as const;

describe("filtros de productos comerciales", () => {
  it("busca sin distinguir tildes o mayúsculas y acepta SKU", () => {
    expect(filterAdminProducts(products, { ...filters, query: " ARMAZON " }).map((item) => item.id)).toEqual(["1"]);
    expect(filterAdminProducts(products, { ...filters, query: "car-2" }).map((item) => item.id)).toEqual(["2"]);
  });
  it("combina estado y categoría", () => {
    expect(filterAdminProducts(products, { ...filters, status: "DRAFT", category: "b" })).toHaveLength(1);
    expect(filterAdminProducts(products, { ...filters, status: "DRAFT", category: "a" })).toEqual([]);
  });
});
