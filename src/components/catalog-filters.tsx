"use client";

import { useState } from "react";
import { descendants, type CatalogFilters } from "@/features/catalog/filters";
import type { Category } from "@/features/catalog/types";

export function CatalogFilterForm({ categories, filters }: { categories: Category[]; filters: CatalogFilters }) {
  const [category, setCategory] = useState(filters.category);
  const root = categories.find((item) => item.slug === category);
  const ids = root ? descendants(categories, root.id).filter((id) => id !== root.id) : [];
  const children = categories.filter((item) => ids.includes(item.id));
  return (
    <form className="filter-form" action="/catalogo" method="get">
      <label id="buscar">Buscar por nombre
        <input name="q" type="search" defaultValue={filters.q} placeholder="Buscar productos" maxLength={100} />
      </label>
      <label>Categoría
        <select name="category" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">Todas</option>
          {categories.filter((item) => !item.parent_id).map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
        </select>
      </label>
      {children.length > 0 && <label>Subcategoría
        <select name="subcategory" key={category} defaultValue={category === filters.category ? filters.subcategory : ""}>
          <option value="">Todas</option>
          {children.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
        </select>
      </label>}
      <label>Precio mínimo
        <input name="min" type="number" min="0" step="0.01" inputMode="decimal" defaultValue={filters.min} placeholder="ARS" />
      </label>
      <label>Precio máximo
        <input name="max" type="number" min="0" step="0.01" inputMode="decimal" defaultValue={filters.max} placeholder="ARS" />
      </label>
      <label>Ordenar
        <select name="sort" defaultValue={filters.sort}>
          <option value="newest">Más recientes</option>
          <option value="price-asc">Menor precio</option>
          <option value="price-desc">Mayor precio</option>
        </select>
      </label>
      <button className="solid-button" type="submit">Aplicar filtros</button>
    </form>
  );
}
