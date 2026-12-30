"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/features/cart/store";
import type { Product } from "@/features/catalog/types";

export function AddToCart({ product }: { product: Product }) {
  const add = useCart((state) => state.add);
  const quantity = useCart((state) => state.items.find((item) => item.id === product.id)?.quantity ?? 0);
  const [added, setAdded] = useState(false);
  return <div className="add-cart">
    <button className="solid-button" type="button" disabled={quantity >= product.stock_quantity}
      onClick={() => { add(product); setAdded(true); }}>
      {product.stock_quantity === 0 ? "Agotado" : quantity >= product.stock_quantity ? "Stock máximo en carrito" : "Agregar al carrito"}
    </button>
    {added && <p role="status">Agregado al carrito. <Link className="inline-link" href="/carrito">Ver carrito</Link></p>}
  </div>;
}
