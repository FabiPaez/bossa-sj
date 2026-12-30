import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { descendants, PAGE_SIZE, type CatalogFilters } from "./filters";
import type { CatalogResult, Category, Product } from "./types";
import { getSupabaseProjectUrl } from "@/lib/supabase-url";
import type { PublishedCatalogSummary } from "@/features/admin/types";

function database() {
  const url = getSupabaseProjectUrl();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? createClient(url, key) : null;
}

const categoryFields = "id,name,slug,description,image_url,parent_id,sort_order";
const productFields = "id,sku,name,slug,description,price,compare_at_price,category_id,stock_quantity,is_featured,created_at,product_images(id,public_url,alt_text,sort_order,is_primary)";

export async function getPublishedCatalogSummary(): Promise<CatalogResult<PublishedCatalogSummary>> {
  const db = database();
  if (!db) return { state: "unconfigured" };
  const published = () => db.from("products").select("id", { count: "exact", head: true }).eq("status", "PUBLISHED");
  const [all, soldOut, lowStock] = await Promise.all([
    published(), published().eq("stock_quantity", 0), published().gt("stock_quantity", 0).lte("stock_quantity", 5),
  ]);
  if (all.error || soldOut.error || lowStock.error || all.count === null || soldOut.count === null || lowStock.count === null) {
    return { state: "error" };
  }
  return { state: "ready", data: { published: all.count, soldOut: soldOut.count, lowStock: lowStock.count } };
}

export const getCategories = cache(async (): Promise<CatalogResult<Category[]>> => {
  const db = database();
  if (!db) return { state: "unconfigured" };
  const { data, error } = await db.from("categories").select(categoryFields)
    .eq("is_active", true).order("sort_order").order("name");
  if (error) return { state: "error" };
  return { state: "ready", data: (data ?? []) as unknown as Category[] };
});

export async function getProducts(options: {
  filters?: CatalogFilters;
  categories?: Category[];
  featured?: boolean;
  categoryId?: string;
  excludeId?: string;
  ids?: string[];
  limit?: number;
} = {}): Promise<CatalogResult<{ products: Product[]; total: number }>> {
  const db = database();
  if (!db) return { state: "unconfigured" };
  const { filters, categories, featured, categoryId, excludeId, ids, limit } = options;
  let query = db.from("products").select(productFields, { count: "exact" }).eq("status", "PUBLISHED");
  if (featured) query = query.eq("is_featured", true);
  if (categoryId) query = query.eq("category_id", categoryId);
  if (excludeId) query = query.neq("id", excludeId);
  if (ids) query = query.in("id", ids);
  if (filters) {
    if (filters.q) query = query.ilike("name", `%${filters.q.replace(/[\\%_]/g, "\\$&")}%`);
    if (filters.min !== undefined) query = query.gte("price", filters.min);
    if (filters.max !== undefined) query = query.lte("price", filters.max);
    const slug = filters.subcategory || filters.category;
    if (slug) {
      const selected = categories?.find((category) => category.slug === slug);
      const parent = categories?.find((category) => category.slug === filters.category);
      if (!selected || (filters.subcategory && (!parent || !descendants(categories ?? [], parent.id).includes(selected.id)))) {
        return { state: "ready", data: { products: [], total: 0 } };
      }
      query = query.in("category_id", descendants(categories ?? [], selected.id));
    }
  }
  if (filters?.sort === "price-asc" || filters?.sort === "price-desc") {
    query = query.order("price", { ascending: filters.sort === "price-asc" }).order("id");
  } else {
    query = query.order("created_at", { ascending: false }).order("id");
  }
  const size = limit ?? PAGE_SIZE;
  const offset = ((filters?.page ?? 1) - 1) * size;
  const { data, count, error, status } = await query.range(offset, offset + size - 1);
  if (status === 416 && filters && filters.page > 1) {
    const firstPage = await query.range(0, 0);
    if (firstPage.error) return { state: "error" };
    return { state: "ready", data: { products: [], total: firstPage.count ?? 0 } };
  }
  if (error) return { state: "error" };
  return { state: "ready", data: { products: (data ?? []) as unknown as Product[], total: count ?? 0 } };
}

export const getProduct = cache(async (slug: string): Promise<CatalogResult<Product | null>> => {
  const db = database();
  if (!db) return { state: "unconfigured" };
  const { data, error } = await db.from("products").select(productFields)
    .eq("status", "PUBLISHED").eq("slug", slug).maybeSingle();
  if (error) return { state: "error" };
  return { state: "ready", data: data as unknown as Product | null };
});
