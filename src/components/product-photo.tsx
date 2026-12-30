"use client";

import { useState } from "react";
import { ProductPlaceholder } from "./product-placeholder";

export function ProductPhoto({ src, alt, eager = false }: { src: string; alt: string; eager?: boolean }) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  if (!src || failedSource === src) {
    return <span className="product-photo-fallback" aria-hidden={alt ? undefined : true}><ProductPlaceholder /></span>;
  }
  // Las fotografías se sirven directamente desde su URL publicada.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" width={800} height={1000}
    onError={() => setFailedSource(src)} />;
}
