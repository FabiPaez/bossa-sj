import Link from "next/link";
import type { Category } from "@/features/catalog/types";

export function CatalogCategories({ categories, selected }: { categories: Category[]; selected: string }) {
  const roots = categories.filter((category) => !category.parent_id);
  if (!roots.length) return null;
  return <nav className="catalog-categories" aria-label="Categorías del catálogo">
    <Link href="/catalogo" aria-current={!selected ? "page" : undefined}>Todas</Link>
    {roots.map((category) => <Link key={category.id} href={`/categorias/${category.slug}`}
      aria-current={selected === category.slug ? "page" : undefined}>{category.name}</Link>)}
  </nav>;
}
