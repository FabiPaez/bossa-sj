"use client";

import { useState, type FormEvent } from "react";
import type { PaymentInfo } from "@/features/checkout/payment-info";
import { z } from "zod";

export function PaymentSettings({ initial, onSave }: { initial: PaymentInfo; onSave: (value: PaymentInfo) => Promise<void> }) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const url = String(form.get("url") || "").trim();
    if (url && (!z.url().safeParse(url).success || !url.startsWith("https://"))) {
      setMessage("Ingresá una URL HTTPS válida."); return;
    }
    setPending(true);
    try {
      await onSave({ bank_transfer: String(form.get("bank") || ""), mercadopago_external: String(form.get("mp") || ""), mercadopago_url: url || undefined });
      setMessage("Instrucciones guardadas.");
    } catch { setMessage("No se pudieron guardar las instrucciones."); }
    finally { setPending(false); }
  }
  return <form className="admin-form" onSubmit={submit}>
    <h2>Instrucciones de pago</h2>
    <label className="admin-field">Transferencia bancaria<textarea name="bank" defaultValue={initial.bank_transfer} /></label>
    <label className="admin-field">MercadoPago<textarea name="mp" defaultValue={initial.mercadopago_external} /></label>
    <label className="admin-field">Enlace externo de MercadoPago<input name="url" type="url" defaultValue={initial.mercadopago_url} /></label>
    <button className="solid-button" type="submit" disabled={pending}>Guardar instrucciones</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
