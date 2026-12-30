"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/features/cart/store";
import type { Product } from "@/features/catalog/types";

export function AddToCart({ product }: { product: Product }) {
  const add = useCart((state) => state.add);
  const quantity = useCart((state) => state.items.find((item) => item.id === product.id)?.quantity ?? 0);
  const [added, setAdded] = useState(false);
  const [requested, setRequested] = useState(1);
  const remaining = Math.max(0, product.stock_quantity - quantity);
  return <div className="add-cart">
    {remaining > 0 && <div className="quantity-control" role="group" aria-label="Cantidad a agregar">
      <button type="button" aria-label="Reducir cantidad" disabled={requested <= 1}
        onClick={() => { setRequested(Math.max(1, requested - 1)); setAdded(false); }}>−</button>
      <span aria-live="polite">{Math.min(requested, remaining)}</span>
      <button type="button" aria-label="Aumentar cantidad" disabled={requested >= remaining}
        onClick={() => { setRequested(Math.min(remaining, requested + 1)); setAdded(false); }}>+</button>
    </div>}
    <button className="solid-button" type="button" disabled={remaining === 0}
      onClick={() => { add(product, Math.min(requested, remaining)); setRequested(1); setAdded(true); }}>
      {product.stock_quantity === 0 ? "Agotado" : quantity >= product.stock_quantity ? "Stock máximo en carrito" : "Agregar al carrito"}
    </button>
    {added && <p role="status">Agregado al carrito. <Link className="inline-link" href="/carrito">Ver carrito</Link></p>}
  </div>;
}
