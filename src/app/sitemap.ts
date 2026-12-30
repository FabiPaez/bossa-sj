import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getCategories, getProducts } from "@/features/catalog/repository";
import { parseFilters } from "@/features/catalog/filters";
import { siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const url = siteUrl();
  if (!url) return [];
  const entries: MetadataRoute.Sitemap = [{ url }, { url: `${url}/catalogo` }];
  const categories = await getCategories();
  if (categories.state === "ready") {
    entries.push(...categories.data.map((category) => ({ url: `${url}/categorias/${category.slug}` })));
  }
  const size = 100;
  let page = 1;
  while (true) {
    const result = await getProducts({ filters: { ...parseFilters({}), page }, limit: size });
    if (result.state !== "ready") break;
    entries.push(...result.data.products.map((product) => ({ url: `${url}/productos/${product.slug}`, lastModified: product.created_at })));
    if (page * size >= result.data.total || !result.data.products.length) break;
    page++;
  }
  return entries;
}
