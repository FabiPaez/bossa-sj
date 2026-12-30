"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductImage } from "@/features/catalog/types";
import { ProductPhoto } from "./catalog-ui";

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const ordered = [...images].sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);
  const [index, setIndex] = useState(0);
  const start = useRef<number | null>(null);
  const move = (step: number) => setIndex((current) => (current + step + ordered.length) % ordered.length);
  if (!ordered.length) return <div className="product-image">Imagen pendiente</div>;
  return <div className="gallery">
    <div className="gallery-main" onTouchStart={(event) => { start.current = event.touches[0].clientX; }}
      onTouchEnd={(event) => {
        if (start.current === null) return;
        const distance = start.current - event.changedTouches[0].clientX;
        if (Math.abs(distance) > 45 && ordered.length > 1) move(distance > 0 ? 1 : -1);
        start.current = null;
      }}>
      <ProductPhoto src={ordered[index].public_url} alt={ordered[index].alt_text || name} eager />
      {ordered.length > 1 && <div className="gallery-arrows">
        <button className="icon-button" type="button" aria-label="Foto anterior" onClick={() => move(-1)}><ChevronLeft /></button>
        <button className="icon-button" type="button" aria-label="Foto siguiente" onClick={() => move(1)}><ChevronRight /></button>
      </div>}
    </div>
    {ordered.length > 1 && <div className="gallery-thumbs">
      {ordered.map((image, position) => <button type="button" key={image.id} aria-label={`Ver foto ${position + 1}`} aria-pressed={position === index} onClick={() => setIndex(position)}>
        <ProductPhoto src={image.public_url} alt="" />
      </button>)}
    </div>}
  </div>;
}
