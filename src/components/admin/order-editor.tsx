"use client";

import { useState, type FormEvent } from "react";
import { nextOrderStatuses } from "@/features/admin/order-transitions";
import type { AdminOrder } from "@/features/admin/types";
import { orderLabels, paymentLabels } from "@/features/customer/order-labels";
import { formatPrice, formatStoreDate } from "@/lib/format";
import type { OrderSummary } from "@/features/customer/types";

export type OrderUpdate = {
  order_status: OrderSummary["order_status"];
  payment_status: OrderSummary["payment_status"];
  notes: string;
};

export function OrderEditor({ order, onSave }: { order: AdminOrder; onSave: (update: OrderUpdate) => Promise<void> }) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const statuses = [order.order_status, ...nextOrderStatuses(order.order_status)];
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const status = String(form.get("status")) as OrderSummary["order_status"];
    if (!statuses.includes(status)) return;
    if (status === "CANCELLED" && order.order_status !== status && !window.confirm("¿Cancelar el pedido y restituir el stock?")) return;
    setPending(true);
    try {
      await onSave({ order_status: status, payment_status: String(form.get("payment")) as OrderSummary["payment_status"], notes: String(form.get("notes") || "") });
      setMessage("Pedido actualizado.");
    } catch { setMessage("No se pudo actualizar el pedido."); }
    finally { setPending(false); }
  }
  return <section className="admin-section">
    <h2>Pedido #{order.order_number}</h2>
    <p>{formatStoreDate(new Date(order.created_at))} · {order.guest_name} · {order.guest_email}</p>
    <p>{order.payment_method === "BANK_TRANSFER" ? "Transferencia bancaria" : "MercadoPago externo"}</p>
    <ul className="order-history">{order.items.map((item, index) => <li key={index}>
      <span>{item.product_name_snapshot} · {item.sku_snapshot} × {item.quantity}</span>
      <strong>{formatPrice(item.unit_price * item.quantity)}</strong>
    </li>)}</ul>
    <p>Total · {formatPrice(order.total)}</p>
    <form className="admin-form" onSubmit={submit}>
      <label className="admin-field">Estado del pedido<select name="status" defaultValue={order.order_status}>
        {statuses.map((status) => <option key={status} value={status}>{orderLabels[status]}</option>)}
      </select></label>
      <label className="admin-field">Estado del pago<select name="payment" defaultValue={order.payment_status}>
        {Object.entries(paymentLabels).map(([status, label]) => <option key={status} value={status}>{label}</option>)}
      </select></label>
      <label className="admin-field">Nota interna<textarea name="notes" rows={3} /></label>
      <button className="solid-button" disabled={pending} type="submit">{pending ? "Guardando…" : "Actualizar pedido"}</button>
      {message && <p role="status">{message}</p>}
    </form>
  </section>;
}
