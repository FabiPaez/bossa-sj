"use client";

import { useState } from "react";
import type { ProductImage } from "@/features/catalog/types";
import { ProductPhoto } from "@/components/catalog-ui";

export function ImageEditor({ images, onChange, onUpload }: {
  images: ProductImage[];
  onChange: (images: ProductImage[]) => void;
  onUpload: (files: File[]) => Promise<ProductImage[]>;
}) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const ordered = [...images].sort((a, b) => a.sort_order - b.sort_order);
  const normalize = (list: ProductImage[]) => list.map((image, sort_order) => ({
    ...image, sort_order,
    is_primary: list.some((item) => item.is_primary) ? image.is_primary : sort_order === 0,
  }));
  function move(index: number, step: number) {
    const next = [...ordered];
    const target = index + step;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(normalize(next));
  }
  async function upload(files: File[]) {
    setMessage("");
    if (files.length + images.length > 8) { setMessage("Se permiten hasta 8 fotografías."); return; }
    if (files.some((file) => !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type))) {
      setMessage("Elegí imágenes JPEG, PNG, WebP o AVIF."); return;
    }
    setLoading(true);
    try {
      const uploaded = await onUpload(files);
      onChange(normalize([...ordered, ...uploaded]));
    } catch { setMessage("No se pudieron cargar las fotografías."); }
    finally { setLoading(false); }
  }
  return <fieldset className="admin-section">
    <legend>Fotografías · {images.length}/8</legend>
    <label className="admin-field">Agregar fotografías
      <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={loading || images.length >= 8}
        onChange={(event) => { const files = Array.from(event.target.files ?? []); event.target.value = ""; if (files.length) void upload(files); }} />
    </label>
    {message && <p role="status">{message}</p>}
    <div className="admin-images">{ordered.map((image, index) => <div key={image.id} className="admin-image">
      <div className="admin-image-preview"><ProductPhoto src={image.public_url} alt={image.alt_text} /></div>
      <label className="admin-field">Texto alternativo
        <input value={image.alt_text} onChange={(event) => onChange(images.map((item) => item.id === image.id ? { ...item, alt_text: event.target.value } : item))} />
      </label>
      <label><input type="radio" checked={image.is_primary} onChange={() => onChange(images.map((item) => ({ ...item, is_primary: item.id === image.id })))} /> Principal</label>
      <div className="admin-actions">
        <button type="button" disabled={index === 0} onClick={() => move(index, -1)}>Subir</button>
        <button type="button" disabled={index === ordered.length - 1} onClick={() => move(index, 1)}>Bajar</button>
        <button type="button" onClick={() => { if (window.confirm("¿Quitar esta fotografía del producto?")) onChange(normalize(ordered.filter((item) => item.id !== image.id))); }}>Quitar</button>
      </div>
    </div>)}</div>
  </fieldset>;
}
