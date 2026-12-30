import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CatalogFilterForm } from "../../src/components/catalog-filters";
import { CatalogCategories } from "../../src/components/catalog-categories";
import { parseFilters } from "../../src/features/catalog/filters";
import type { Category } from "../../src/features/catalog/types";

const categories: Category[] = [
  ["04e74781-3e60-41c2-9211-78e00b98b7a9", "Carteras", "carteras"],
  ["31de972b-64ba-459e-b2aa-e4f39f80e0c1", "Relojes", "relojes"],
  ["c1e84d0f-9612-4caf-aa30-68ee8ae24471", "Gafas de sol", "gafas-de-sol"],
  ["4c9bf23e-31bc-4538-98ba-49f022d2c750", "Armazones", "armazones"],
].map(([id, name, slug], index) => ({
  id, name, slug, description: null, image_url: null, parent_id: null, sort_order: index + 1,
}));

describe("categorías del filtro", () => {
  it("ofrece enlaces de navegación para las categorías raíz", () => {
    const html = renderToStaticMarkup(createElement(CatalogCategories, {
      categories: [...categories, { ...categories[0], id: "child", slug: "subcategoria", parent_id: categories[0].id }],
      selected: "relojes",
    }));
    expect(html).toContain('href="/categorias/carteras"');
    expect(html).toContain('href="/categorias/relojes"');
    expect(html).not.toContain("/categorias/subcategoria");
    expect(html).toContain('aria-current="page"');
  });

  it("muestra las cuatro categorías raíz recibidas", () => {
    const html = renderToStaticMarkup(createElement(CatalogFilterForm, { categories, filters: parseFilters({}) }));
    for (const category of categories) {
      expect(html).toContain(`value="${category.slug}"`);
      expect(html).toContain(category.name);
    }
    expect(html).not.toContain("Subcategoría");
  });

  it("conserva la categoría seleccionada", () => {
    const html = renderToStaticMarkup(createElement(CatalogFilterForm, {
      categories, filters: parseFilters({ category: "relojes" }),
    }));
    expect(html).toContain('value="relojes" selected=""');
  });
});
