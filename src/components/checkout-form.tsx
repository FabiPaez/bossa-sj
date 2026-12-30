"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { useCartReady } from "./cart-hydration";
import { useCart } from "@/features/cart/store";
import { checkoutSchema, type CheckoutInput, type OrderReceipt } from "@/features/checkout/schema";
import { formatPrice } from "@/lib/format";
import type { PaymentInfo } from "@/features/checkout/payment-info";

export function CheckoutForm({ paymentInfo }: { paymentInfo: PaymentInfo }) {
  const ready = useCartReady();
  const items = useCart((state) => state.items);
  const clear = useCart((state) => state.clear);
  const snapshot = useRef<CheckoutInput | null>(null);
  const [pending, setPending] = useState(false);
  const [retry, setRetry] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [method, setMethod] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !navigator.onLine) {
      setError("Necesitás conexión para confirmar el pedido.");
      return;
    }
    if (!snapshot.current) {
      const form = new FormData(event.currentTarget);
      const value = (name: string) => String(form.get(name) ?? "");
      const parsed = checkoutSchema.safeParse({
        requestId: crypto.randomUUID(),
        items: items.map((item) => ({ productId: item.id, quantity: item.quantity })),
        buyer: { firstName: value("firstName"), lastName: value("lastName"), email: value("email"), phone: value("phone") },
        address: {
          province: value("province"), city: value("city"), street: value("street"), number: value("number"),
          apartment: value("apartment"), postalCode: value("postalCode"), references: value("references"),
        },
        paymentMethod: value("paymentMethod"),
      });
      if (!parsed.success) {
        setError("Revisá los datos del comprador y de entrega.");
        return;
      }
      snapshot.current = parsed.data;
    }
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(snapshot.current),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 400 || response.status === 409) {
          snapshot.current = null;
          setRetry(false);
        } else setRetry(true);
        setError(result.error || "No se pudo confirmar el pedido.");
        return;
      }
      setReceipt(result as OrderReceipt);
      snapshot.current = null;
      setRetry(false);
      clear();
    } catch {
      setRetry(true);
      setError("Se interrumpió la conexión. Reintentá esta misma operación para confirmar el resultado.");
    } finally {
      setPending(false);
    }
  }

  if (receipt) return <section className="checkout-result" role="status">
    <h2>Pedido recibido</h2>
    <p>Pedido #{receipt.order_number} · {formatPrice(receipt.total)}</p>
    <p>El pago está pendiente de confirmación y la entrega se coordinará manualmente.</p>
    {method === "BANK_TRANSFER" && paymentInfo.bank_transfer && <p>{paymentInfo.bank_transfer}</p>}
    {method === "MERCADOPAGO_EXTERNAL" && paymentInfo.mercadopago_external && <p>{paymentInfo.mercadopago_external}</p>}
    {method === "MERCADOPAGO_EXTERNAL" && paymentInfo.mercadopago_url && <p><a className="inline-link" href={paymentInfo.mercadopago_url}>Ir a MercadoPago</a></p>}
    <Link className="solid-button" href="/catalogo">Volver al catálogo</Link>
  </section>;
  if (!ready) return <p role="status">Cargando carrito…</p>;
  if (!items.length) return <p>Tu carrito está vacío. <Link className="inline-link" href="/catalogo">Explorar catálogo</Link></p>;
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return <div className="cart-layout">
    <form className="checkout-form" onSubmit={submit}>
      <fieldset disabled={pending || retry}>
        <legend>Datos del comprador</legend>
        <div className="checkout-fields">
          <label>Nombre<input name="firstName" autoComplete="given-name" required maxLength={200} /></label>
          <label>Apellido<input name="lastName" autoComplete="family-name" required maxLength={200} /></label>
          <label>Email<input name="email" type="email" autoComplete="email" required /></label>
          <label>Teléfono<input name="phone" type="tel" autoComplete="tel" required maxLength={200} /></label>
        </div>
      </fieldset>
      <fieldset disabled={pending || retry}>
        <legend>Entrega</legend>
        <div className="checkout-fields">
          <label>Provincia<input name="province" autoComplete="address-level1" required maxLength={200} /></label>
          <label>Localidad<input name="city" autoComplete="address-level2" required maxLength={200} /></label>
          <label>Calle<input name="street" autoComplete="address-line1" required maxLength={200} /></label>
          <label>Número<input name="number" required maxLength={200} /></label>
          <label>Departamento (opcional)<input name="apartment" autoComplete="address-line2" maxLength={100} /></label>
          <label>Código postal<input name="postalCode" autoComplete="postal-code" required maxLength={200} /></label>
          <label>Referencias (opcional)<input name="references" maxLength={1000} /></label>
        </div>
      </fieldset>
      <fieldset disabled={pending || retry}>
        <legend>Medio de pago</legend>
        <label className="payment-option"><input type="radio" name="paymentMethod" value="MERCADOPAGO_EXTERNAL" required onChange={(event) => setMethod(event.target.value)} /> MercadoPago externo</label>
        <label className="payment-option"><input type="radio" name="paymentMethod" value="BANK_TRANSFER" required onChange={(event) => setMethod(event.target.value)} /> Transferencia bancaria</label>
        {method === "BANK_TRANSFER" && paymentInfo.bank_transfer && <p>{paymentInfo.bank_transfer}</p>}
        {method === "MERCADOPAGO_EXTERNAL" && paymentInfo.mercadopago_external && <p>{paymentInfo.mercadopago_external}</p>}
      </fieldset>
      {error && <p className="field-error" role="alert">{error}</p>}
      {retry && <p>Para evitar pedidos duplicados, reintentá con los mismos datos.</p>}
      <button className="solid-button" type="submit" disabled={pending}>{pending ? "Confirmando…" : retry ? "Reintentar confirmación" : "Confirmar pedido"}</button>
      {!retry && <Link className="inline-link" href="/carrito">Volver al carrito</Link>}
    </form>
    <aside className="cart-summary">
      <h2>Resumen</h2>
      {items.map((item) => <p key={item.id}>{item.name} × {item.quantity}</p>)}
      <strong>Subtotal estimado · {formatPrice(total)}</strong>
      <p>Entrega pendiente de coordinación. El servidor confirmará el importe y el stock.</p>
    </aside>
  </div>;
}
