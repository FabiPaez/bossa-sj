import Link from "next/link";
import type { CartItem } from "@/features/cart/store";
import { formatPrice } from "@/lib/format";

export function CheckoutSummary({ items, canEdit }: { items: CartItem[]; canEdit: boolean }) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return <aside className="cart-summary checkout-summary" aria-label="Resumen de compra">
    <h2>Resumen</h2>
    <ul className="summary-items">
      {items.map((item) => <li key={item.id}>
        <div><span>{item.name}</span><small>{item.quantity} × {formatPrice(item.price)}</small></div>
        <strong>{formatPrice(item.price * item.quantity)}</strong>
      </li>)}
    </ul>
    <strong>Subtotal estimado · {formatPrice(total)}</strong>
    <p>Entrega pendiente de coordinación. El servidor confirmará el importe y el stock.</p>
    {canEdit && <Link className="inline-link" href="/carrito">Editar carrito</Link>}
  </aside>;
}
