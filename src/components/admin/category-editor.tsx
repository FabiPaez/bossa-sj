"use client";

import { useState, type FormEvent } from "react";
import { categoryEditSchema } from "@/features/admin/validation";
import type { AdminCategory, CategoryEdit } from "@/features/admin/types";
import { descendants } from "@/features/catalog/filters";

export function CategoryEditor({ id, initial, categories, onSave }: {
  id?: string; initial: CategoryEdit; categories: AdminCategory[]; onSave: (category: CategoryEdit) => Promise<void>;
}) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const excluded = id ? descendants(categories, id) : [];
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? "");
    const parsed = categoryEditSchema.safeParse({
      name: value("name"), slug: value("slug"), description: value("description"), image_url: value("image"),
      parent_id: value("parent") || null, sort_order: Number(value("sort")), is_active: form.has("active"),
    });
    if (!parsed.success) { setMessage(parsed.error.issues.map((issue) => issue.message).join(" ")); return; }
    setPending(true);
    try { await onSave(parsed.data); setMessage("Categoría guardada."); }
    catch { setMessage("No se pudo guardar la categoría."); }
    finally { setPending(false); }
  }
  return <form className="admin-form" onSubmit={submit}>
    <div className="admin-fields">
      <label className="admin-field">Nombre<input name="name" defaultValue={initial.name} required /></label>
      <label className="admin-field">Slug<input name="slug" defaultValue={initial.slug} required /></label>
      <label className="admin-field">Descripción<textarea name="description" defaultValue={initial.description} /></label>
      <label className="admin-field">URL de imagen<input name="image" defaultValue={initial.image_url} /></label>
      <label className="admin-field">Categoría superior<select name="parent" defaultValue={initial.parent_id ?? ""}>
        <option value="">Categoría raíz</option>
        {categories.filter((item) => !excluded.includes(item.id)).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      <label className="admin-field">Orden<input name="sort" type="number" step="1" defaultValue={initial.sort_order} required /></label>
      <label><input name="active" type="checkbox" defaultChecked={initial.is_active} /> Activa</label>
    </div>
    <button className="solid-button" disabled={pending} type="submit">{pending ? "Guardando…" : "Guardar categoría"}</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
