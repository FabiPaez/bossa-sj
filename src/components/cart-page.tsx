"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCartReady } from "./cart-hydration";
import { ProductPhoto } from "./catalog-ui";
import { useCart } from "@/features/cart/store";
import type { Product } from "@/features/catalog/types";
import { formatPrice } from "@/lib/format";

export function CartPage() {
  const ready = useCartReady();
  const items = useCart((state) => state.items);
  const setQuantity = useCart((state) => state.setQuantity);
  const remove = useCart((state) => state.remove);
  const clear = useCart((state) => state.clear);
  const reconcile = useCart((state) => state.reconcile);
  const [notice, setNotice] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const current = useCart.getState().items;
    if (!current.length) return;
    const controller = new AbortController();
    fetch("/api/cart/availability", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(current.map((item) => item.id)), signal: controller.signal,
    }).then(async (response) => {
      if (!response.ok) throw new Error("availability");
      reconcile(await response.json() as Product[]);
    }).catch(() => { if (!controller.signal.aborted) setNotice("No se pudo actualizar el stock. Se verificará al confirmar."); });
    return () => controller.abort();
  }, [ready, reconcile]);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (!ready) return <p role="status">Cargando carrito…</p>;
  if (!items.length) return <p className="catalog-notice">Tu carrito está vacío. <Link className="inline-link" href="/catalogo">Explorar catálogo</Link></p>;
  return <div className="cart-layout">
    <div>
      {notice && <p role="status">{notice}</p>}
      <ul className="cart-list">{items.map((item) => <li key={item.id}>
        {item.image && <div className="cart-photo"><ProductPhoto src={item.image} alt="" /></div>}
        <div className="cart-item-info">
          <Link href={`/productos/${item.slug}`}><strong>{item.name}</strong></Link>
          <p>{formatPrice(item.price)}</p>
          {item.stock < item.quantity && <p className="field-error">Stock disponible: {item.stock}. Ajustá la cantidad o quitá el producto.</p>}
          <div className="cart-controls">
            <div className="quantity-control" role="group" aria-label={`Cantidad de ${item.name}`}>
              <button type="button" aria-label={`Reducir cantidad de ${item.name}`} disabled={item.quantity <= 1}
                onClick={() => setQuantity(item.id, item.quantity - 1)}>−</button>
              <span aria-live="polite">{item.quantity}</span>
              <button type="button" aria-label={`Aumentar cantidad de ${item.name}`} disabled={item.quantity >= item.stock}
                onClick={() => setQuantity(item.id, item.quantity + 1)}>+</button>
            </div>
            <button type="button" className="inline-link" onClick={() => remove(item.id)}>Quitar</button>
          </div>
        </div>
        <strong>{formatPrice(item.price * item.quantity)}</strong>
      </li>)}</ul>
      {confirmClear ? <div className="cart-controls" role="group" aria-label="Confirmar vaciado">
        <span>¿Vaciar el carrito?</span>
        <button type="button" className="inline-link" onClick={() => { clear(); setConfirmClear(false); }}>Sí, vaciar</button>
        <button type="button" className="inline-link" onClick={() => setConfirmClear(false)}>Cancelar</button>
      </div> : <button type="button" className="inline-link" onClick={() => setConfirmClear(true)}>Vaciar carrito</button>}
    </div>
    <aside className="cart-summary">
      <h2>Resumen</h2><p>Subtotal · {formatPrice(total)}</p>
      <p>Entrega pendiente de coordinación.</p>
      {items.some((item) => item.quantity > item.stock) ? <p className="field-error">Revisá la disponibilidad para continuar.</p> :
        <Link className="solid-button" href="/checkout">Continuar compra</Link>}
    </aside>
  </div>;
}
