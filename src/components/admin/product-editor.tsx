"use client";

import { useState, type FormEvent } from "react";
import { ImageEditor } from "./image-editor";
import { productEditSchema } from "@/features/admin/validation";
import type { AdminCategory, ProductEdit } from "@/features/admin/types";
import type { ProductImage } from "@/features/catalog/types";

export function ProductEditor({ initial, categories, onSave, onUpload }: {
  initial: ProductEdit;
  categories: AdminCategory[];
  onSave: (product: ProductEdit) => Promise<void>;
  onUpload: (files: File[]) => Promise<ProductImage[]>;
}) {
  const [images, setImages] = useState(initial.product_images);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? "");
    const parsed = productEditSchema.safeParse({
      sku: value("sku"), name: value("name"), slug: value("slug"), description: value("description"),
      price: Number(value("price")), compare_at_price: value("compare") ? Number(value("compare")) : null,
      category_id: value("category"), stock_quantity: Number(value("stock")),
      is_featured: form.has("featured"), status: value("status"), product_images: images,
    });
    if (!parsed.success) { setMessage(parsed.error.issues.map((issue) => issue.message).join(" ")); return; }
    if (parsed.data.status === "ARCHIVED" && initial.status !== "ARCHIVED" && !window.confirm("¿Archivar este producto?")) return;
    setPending(true);
    try { await onSave(parsed.data); setMessage("Producto guardado."); }
    catch { setMessage("No se pudo guardar el producto."); }
    finally { setPending(false); }
  }
  return <form className="admin-form" onSubmit={submit}>
    <div className="admin-fields">
      <label className="admin-field">Nombre<input name="name" defaultValue={initial.name} required /></label>
      <label className="admin-field">SKU<input name="sku" defaultValue={initial.sku} required /></label>
      <label className="admin-field">Slug<input name="slug" defaultValue={initial.slug} required /></label>
      <label className="admin-field">Categoría<select name="category" defaultValue={initial.category_id} required>
        <option value="">Elegir categoría</option>
        {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      <label className="admin-field">Precio ARS<input name="price" type="number" min="0.01" step="0.01" defaultValue={initial.price || ""} required /></label>
      <label className="admin-field">Precio anterior<input name="compare" type="number" min="0.01" step="0.01" defaultValue={initial.compare_at_price ?? ""} /></label>
      <label className="admin-field">Stock<input name="stock" type="number" min="0" step="1" defaultValue={initial.stock_quantity} required /></label>
      <label className="admin-field">Estado<select name="status" defaultValue={initial.status}>
        <option value="DRAFT">Borrador</option><option value="PUBLISHED">Publicado</option><option value="ARCHIVED">Archivado</option>
      </select></label>
      <label className="admin-field">Descripción<textarea name="description" defaultValue={initial.description} rows={5} /></label>
      <label><input type="checkbox" name="featured" defaultChecked={initial.is_featured} /> Producto destacado</label>
    </div>
    <ImageEditor images={images} onChange={setImages} onUpload={onUpload} />
    <button className="solid-button" disabled={pending} type="submit">{pending ? "Guardando…" : "Guardar producto"}</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
