import { describe, expect, it } from "vitest";
import { catalogPageNumbers, descendants, filterQuery, hasCatalogFilters, parseFilters, primaryImage, removeCatalogFilter, rootCategory } from "../../src/features/catalog/filters";
import type { Category } from "../../src/features/catalog/types";

const category = (id: string, parent_id: string | null): Category => ({
  id, parent_id, name: id, slug: id, description: null, image_url: null, sort_order: 0,
});

describe("filtros del catálogo", () => {
  it("limita los números de paginación y conserva los extremos", () => {
    expect(catalogPageNumbers(1, 0)).toEqual([]);
    expect(catalogPageNumbers(2, 4)).toEqual([1, 2, 3, 4]);
    expect(catalogPageNumbers(6, 12)).toEqual([1, "gap", 5, 6, 7, "gap", 12]);
    expect(catalogPageNumbers(20, 4)).toEqual([1, 2, 3, 4]);
  });

  it("quita filtros individuales y vuelve a la primera página", () => {
    const filters = parseFilters({ q: "reloj", category: "relojes", subcategory: "digitales", min: "100", page: "3", sort: "price-asc" });
    expect(filterQuery(removeCatalogFilter(filters, "category"))).toBe("?q=reloj&min=100&sort=price-asc");
    expect(filterQuery(removeCatalogFilter(filters, "min"))).toBe("?q=reloj&category=relojes&subcategory=digitales&sort=price-asc");
    expect(filters.page).toBe(3);
  });

  it("distingue filtros activos de un catálogo vacío", () => {
    expect(hasCatalogFilters(parseFilters({}))).toBe(false);
    expect(hasCatalogFilters(parseFilters({ min: "0" }))).toBe(true);
    expect(hasCatalogFilters(parseFilters({ q: "reloj" }))).toBe(true);
    expect(hasCatalogFilters(parseFilters({ page: "2" }))).toBe(true);
  });

  it("normaliza parámetros y conserva filtros en la paginación", () => {
    const filters = parseFilters({ q: " reloj ", min: "100", max: "-1", sort: "price-asc", page: "2" });
    expect(filters).toMatchObject({ q: "reloj", min: 100, max: undefined, sort: "price-asc", page: 2 });
    expect(filterQuery(filters, 3)).toBe("?q=reloj&min=100&sort=price-asc&page=3");
  });
  it("usa valores predeterminados para parámetros inválidos", () => {
    expect(parseFilters({ page: "NaN", sort: "otro", min: "Infinity" })).toMatchObject({ page: 1, sort: "newest", min: undefined });
  });
  it("recorre categorías profundas sin repetir nodos", () => {
    const categories = [category("a", null), category("b", "a"), category("c", "b")];
    expect(descendants(categories, "a")).toEqual(["a", "b", "c"]);
    expect(rootCategory(categories, categories[2]).id).toBe("a");
    expect(descendants([category("a", "b"), category("b", "a")], "a")).toEqual(["a", "b"]);
  });
  it("prioriza la fotografía principal", () => {
    const image = { id: "1", public_url: "/1", alt_text: "", sort_order: 0, is_primary: false };
    const primary = { ...image, id: "2", sort_order: 1, is_primary: true };
    expect(primaryImage({ product_images: [image, primary] })?.id).toBe("2");
  });
});
