import type { AdminProduct } from "./types";

export type AdminProductFilters = {
  query: string;
  status: "ALL" | AdminProduct["status"];
  category: string;
};

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es-AR");
}

export function filterAdminProducts(products: AdminProduct[], filters: AdminProductFilters) {
  const query = normalize(filters.query.trim());
  return products.filter((product) =>
    (!query || normalize(`${product.name} ${product.sku} ${product.slug}`).includes(query)) &&
    (filters.status === "ALL" || product.status === filters.status) &&
    (!filters.category || product.category_id === filters.category),
  );
}
