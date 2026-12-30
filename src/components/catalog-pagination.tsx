import Link from "next/link";
import { catalogPageNumbers, filterQuery, type CatalogFilters } from "@/features/catalog/filters";

export function CatalogPagination({ filters, pages }: { filters: CatalogFilters; pages: number }) {
  if (pages < 2) return null;
  const current = Math.min(filters.page, pages);
  const href = (page: number) => `/catalogo${filterQuery(filters, page)}`;
  return <nav className="pagination" aria-label="Paginación">
    {current > 1 && <Link href={href(current - 1)}>Anterior</Link>}
    {catalogPageNumbers(current, pages).map((page, index) => page === "gap"
      ? <span key={`gap-${index}`} aria-hidden="true">…</span>
      : page === current
        ? <span key={page} aria-current="page" aria-label={`Página ${page}`}>{page}</span>
        : <Link key={page} href={href(page)} aria-label={`Página ${page}`}>{page}</Link>)}
    {current < pages && <Link href={href(current + 1)}>Siguiente</Link>}
  </nav>;
}
