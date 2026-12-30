"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductImage } from "@/features/catalog/types";
import { ProductPhoto } from "./catalog-ui";
import { ProductPlaceholder } from "./product-placeholder";

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const ordered = [...images].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);
  const [index, setIndex] = useState(0);
  const start = useRef<number | null>(null);
  const active = Math.min(index, Math.max(0, ordered.length - 1));
  const move = (step: number) => setIndex((current) => (Math.min(current, ordered.length - 1) + step + ordered.length) % ordered.length);
  if (!ordered.length) return <div className="product-image"><ProductPlaceholder /></div>;
  return <div className="gallery" role="region" aria-label={`Galería de ${name}`}>
    <div className="gallery-main" tabIndex={ordered.length > 1 ? 0 : undefined}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || ordered.length < 2) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
      onTouchCancel={() => { start.current = null; }}
      onTouchStart={(event) => { start.current = event.touches[0].clientX; }}
      onTouchEnd={(event) => {
        if (start.current === null) return;
        const distance = start.current - event.changedTouches[0].clientX;
        if (Math.abs(distance) > 45 && ordered.length > 1) move(distance > 0 ? 1 : -1);
        start.current = null;
      }}>
      <ProductPhoto src={ordered[active].public_url} alt={ordered[active].alt_text || name} eager />
      {ordered.length > 1 && <div className="gallery-arrows">
        <button className="icon-button" type="button" aria-label="Foto anterior" onClick={() => move(-1)}><ChevronLeft /></button>
        <button className="icon-button" type="button" aria-label="Foto siguiente" onClick={() => move(1)}><ChevronRight /></button>
      </div>}
    </div>
    {ordered.length > 1 && <p className="gallery-position" role="status">Foto {active + 1} de {ordered.length}</p>}
    {ordered.length > 1 && <div className="gallery-thumbs">
      {ordered.map((image, position) => <button type="button" key={image.id} aria-label={`Ver foto ${position + 1}`} aria-pressed={position === active} onClick={() => setIndex(position)}>
        <ProductPhoto src={image.public_url} alt="" />
      </button>)}
    </div>}
  </div>;
}
