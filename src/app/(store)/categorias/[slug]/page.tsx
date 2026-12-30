import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CatalogPage } from "@/components/catalog-page";
import { getCategories } from "@/features/catalog/repository";
import { parseFilters, rootCategory } from "@/features/catalog/filters";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { slug } = await params;
  const result = await getCategories();
  const category = result.state === "ready" ? result.data.find((item) => item.slug === slug) : null;
  return category ? { title: category.name, description: category.description || `Accesorios BOSSA · ${category.name}`, alternates: { canonical: `/categorias/${category.slug}` } } : { title: "Categoría" };
}

export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params;
  const result = await getCategories();
  if (result.state !== "ready") return <main className="page-container"><p role="status">No se pudo cargar esta categoría.</p></main>;
  const category = result.data.find((item) => item.slug === slug);
  if (!category) notFound();
  const filters = parseFilters(await searchParams);
  const root = rootCategory(result.data, category);
  return <CatalogPage title={category.name} description={category.description}
    childrenCategories={result.data.filter((item) => item.parent_id === category.id)}
    filters={{ ...filters, category: root.slug, subcategory: category.parent_id ? slug : "" }} />;
}
