import Link from "next/link";
import { CatalogFilterForm } from "./catalog-filters";
import { CatalogCategories } from "./catalog-categories";
import { CatalogActiveFilters } from "./catalog-active-filters";
import { CatalogNotice, ProductCard } from "./catalog-ui";
import { filterQuery, hasCatalogFilters, PAGE_SIZE, type CatalogFilters } from "@/features/catalog/filters";
import { getCategories, getProducts } from "@/features/catalog/repository";
import type { Category } from "@/features/catalog/types";

export async function CatalogPage({ filters, title = "Catálogo", description, childrenCategories = [] }: {
  filters: CatalogFilters; title?: string; description?: string | null; childrenCategories?: Category[];
}) {
  const categories = await getCategories();
  const list = categories.state === "ready" ? categories.data : [];
  const result = await getProducts({ filters, categories: list });
  const pages = result.state === "ready" ? Math.ceil(result.data.total / PAGE_SIZE) : 0;
  return (
    <main className="page-container">
      <div className="page-intro">
        <p className="eyebrow">BOSSA / Tienda</p>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      <CatalogCategories categories={list} selected={filters.category} />
      {childrenCategories.length > 0 && <nav className="subcategory-links" aria-label="Subcategorías">
        {childrenCategories.map((category) => <Link key={category.id} href={`/categorias/${category.slug}`}>{category.name}</Link>)}
      </nav>}
      {categories.state === "error" && <p className="catalog-notice" role="status">
        No pudimos cargar las categorías. Recargá la página para reintentar.
      </p>}
      {categories.state === "ready" && list.length === 0 && <p className="catalog-notice" role="status">
        Todavía no hay categorías disponibles.
      </p>}
      <CatalogFilterForm key={filterQuery(filters)} categories={list} filters={filters} />
      <CatalogActiveFilters filters={filters} categories={list} />
      {result.state !== "ready" ? <CatalogNotice state={result.state} /> :
        result.data.products.length ? <>
          <p className="result-count">{result.data.total} productos</p>
          <div className="product-grid">{result.data.products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        </> : hasCatalogFilters(filters) ?
          <p className="catalog-notice">No hay productos para estos filtros. <Link className="inline-link" href="/catalogo">Ver todo el catálogo</Link></p> :
          <p className="catalog-notice" role="status">Todavía no hay productos publicados.</p>}
      {pages > 1 && <nav className="pagination" aria-label="Paginación">
        {filters.page > 1 && <Link href={`/catalogo${filterQuery(filters, filters.page - 1)}`}>Anterior</Link>}
        <span>Página {filters.page} de {pages}</span>
        {filters.page < pages && <Link href={`/catalogo${filterQuery(filters, filters.page + 1)}`}>Siguiente</Link>}
      </nav>}
    </main>
  );
}
