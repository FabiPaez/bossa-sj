import { orderLabels, paymentLabels } from "@/features/customer/order-labels";
import type { OrderSummary } from "@/features/customer/types";
import { formatPrice, formatStoreDate } from "@/lib/format";

export function OrderHistory({ orders }: { orders: OrderSummary[] }) {
  if (!orders.length) return <p className="catalog-notice">Todavía no hay pedidos para mostrar.</p>;
  return <ul className="order-history">
    {orders.map((order) => <li key={order.id}>
      <div><strong>Pedido #{order.order_number}</strong><p>{formatStoreDate(new Date(order.created_at))}</p></div>
      <div><p>Pedido · {orderLabels[order.order_status]}</p><p>Pago · {paymentLabels[order.payment_status]}</p></div>
      <strong>{formatPrice(order.total)}</strong>
    </li>)}
  </ul>;
}
