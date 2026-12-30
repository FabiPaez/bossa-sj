"use client";

import { useState } from "react";
import { filterAdminProducts, type AdminProductFilters } from "@/features/admin/product-list";
import type { AdminCategory, AdminProduct } from "@/features/admin/types";

const initialFilters: AdminProductFilters = { query: "", status: "ALL", category: "" };
const statusLabels = { DRAFT: "Borrador", PUBLISHED: "Publicado", ARCHIVED: "Archivado" };

export function AdminProductList({ products, categories, selected, onSelect }: {
  products: AdminProduct[]; categories: AdminCategory[]; selected: string | null; onSelect: (id: string) => void;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const visible = filterAdminProducts(products, filters);
  return <div>
    <div className="admin-fields">
      <label className="admin-field">Buscar producto<input type="search" value={filters.query}
        onChange={(event) => setFilters({ ...filters, query: event.target.value })} placeholder="Nombre o SKU" /></label>
      <label className="admin-field">Estado<select value={filters.status}
        onChange={(event) => setFilters({ ...filters, status: event.target.value as AdminProductFilters["status"] })}>
        <option value="ALL">Todos</option>
        {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <label className="admin-field">Categoría<select value={filters.category}
        onChange={(event) => setFilters({ ...filters, category: event.target.value })}>
        <option value="">Todas</option>
        {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
      </select></label>
    </div>
    <p role="status">{visible.length} de {products.length} productos</p>
    <button type="button" className="inline-link" onClick={() => setFilters(initialFilters)}>Limpiar filtros</button>
    {visible.length ? <div className="admin-list">{visible.map((product) => <button key={product.id} type="button"
      aria-pressed={selected === product.id} onClick={() => onSelect(product.id)}>
      {product.name} · {product.sku} · {statusLabels[product.status]}
    </button>)}</div> : <p>No hay productos que coincidan con los filtros.</p>}
  </div>;
}
