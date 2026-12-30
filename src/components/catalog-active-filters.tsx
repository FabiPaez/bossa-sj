import Link from "next/link";
import { X } from "lucide-react";
import { filterQuery, removeCatalogFilter, type CatalogFilters, type RemovableCatalogFilter } from "@/features/catalog/filters";
import type { Category } from "@/features/catalog/types";
import { formatPrice } from "@/lib/format";

export function CatalogActiveFilters({ filters, categories }: { filters: CatalogFilters; categories: Category[] }) {
  const categoryName = (slug: string) => categories.find((category) => category.slug === slug)?.name || slug;
  const active: { field: RemovableCatalogFilter; label: string }[] = [];
  if (filters.q) active.push({ field: "q", label: `Búsqueda: ${filters.q}` });
  if (filters.category) active.push({ field: "category", label: categoryName(filters.category) });
  if (filters.subcategory) active.push({ field: "subcategory", label: categoryName(filters.subcategory) });
  if (filters.min !== undefined) active.push({ field: "min", label: `Desde ${formatPrice(filters.min)}` });
  if (filters.max !== undefined) active.push({ field: "max", label: `Hasta ${formatPrice(filters.max)}` });
  if (!active.length) return null;
  return <nav className="active-filters" aria-label="Filtros activos">
    <span>Filtros activos</span>
    {active.map(({ field, label }) => <Link key={field} href={`/catalogo${filterQuery(removeCatalogFilter(filters, field))}`}
      aria-label={`Quitar filtro: ${label}`}>{label} <X size={15} aria-hidden="true" /></Link>)}
    <Link className="inline-link" href="/catalogo">Limpiar todos</Link>
  </nav>;
}
