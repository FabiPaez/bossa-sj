import type { Category } from "./types";

export const PAGE_SIZE = 12;
export type CatalogFilters = {
  q: string;
  category: string;
  subcategory: string;
  min?: number;
  max?: number;
  sort: "newest" | "price-asc" | "price-desc";
  page: number;
};

export function hasCatalogFilters(filters: CatalogFilters): boolean {
  return Boolean(filters.q || filters.category || filters.subcategory ||
    filters.min !== undefined || filters.max !== undefined || filters.page > 1);
}

export type RemovableCatalogFilter = "q" | "category" | "subcategory" | "min" | "max";

export function removeCatalogFilter(filters: CatalogFilters, field: RemovableCatalogFilter): CatalogFilters {
  const next = { ...filters, page: 1 };
  if (field === "min" || field === "max") delete next[field];
  else next[field] = "";
  if (field === "category") next.subcategory = "";
  return next;
}

export function catalogPageNumbers(current: number, total: number): (number | "gap")[] {
  if (total < 1) return [];
  const page = Math.max(1, Math.min(current, total));
  const visible = new Set([1, total, page - 1, page, page + 1].filter((n) => n >= 1 && n <= total));
  const numbers = [...visible].sort((a, b) => a - b);
  const result: (number | "gap")[] = [];
  numbers.forEach((number, index) => {
    const previous = numbers[index - 1];
    if (previous && number - previous === 2) result.push(previous + 1);
    else if (previous && number - previous > 2) result.push("gap");
    result.push(number);
  });
  return result;
}

type SearchParams = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => typeof value === "string" ? value : "";

export function parseFilters(params: SearchParams): CatalogFilters {
  const price = (value: string) => {
    if (!value.trim()) return undefined;
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : undefined;
  };
  const page = Number(first(params.page));
  const sort = first(params.sort);
  return {
    q: first(params.q).trim().slice(0, 100),
    category: first(params.category),
    subcategory: first(params.subcategory),
    min: price(first(params.min)),
    max: price(first(params.max)),
    sort: sort === "price-asc" || sort === "price-desc" ? sort : "newest",
    page: Number.isSafeInteger(page) && page > 0 ? Math.min(page, 10000) : 1,
  };
}

export function descendants(categories: Category[], rootId: string): string[] {
  const seen = new Set([rootId]);
  const queue = [rootId];
  while (queue.length) {
    const id = queue.shift();
    for (const category of categories) {
      if (category.parent_id === id && !seen.has(category.id)) {
        seen.add(category.id);
        queue.push(category.id);
      }
    }
  }
  return [...seen];
}

export function rootCategory(categories: Category[], category: Category): Category {
  const seen = new Set<string>();
  let current = category;
  while (current.parent_id && !seen.has(current.id)) {
    seen.add(current.id);
    const parent = categories.find((item) => item.id === current.parent_id);
    if (!parent) break;
    current = parent;
  }
  return current;
}

export function primaryImage(product: { product_images: import("./types").ProductImage[] }) {
  return [...product.product_images].sort((a, b) =>
    Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order
  )[0];
}

export function filterQuery(filters: CatalogFilters, page = filters.page): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.subcategory) params.set("subcategory", filters.subcategory);
  if (filters.min !== undefined) params.set("min", String(filters.min));
  if (filters.max !== undefined) params.set("max", String(filters.max));
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `?${query}` : "";
}
