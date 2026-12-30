import { dashboardMetrics } from "@/features/admin/dashboard";
import type { AdminOrder, AdminProduct } from "@/features/admin/types";
import { orderLabels, paymentLabels } from "@/features/customer/order-labels";
import { formatPrice, formatStoreDate } from "@/lib/format";

export function AdminDashboard({ orders, products }: { orders: AdminOrder[]; products: AdminProduct[] }) {
  const metrics = dashboardMetrics(orders, products);
  const cards = [
    ["Pedidos totales", metrics.orders], ["Pendientes", metrics.pending], ["Confirmados", metrics.confirmed],
    ["Importe solicitado", formatPrice(metrics.requested)], ["Importe cobrado", formatPrice(metrics.paid)],
    ["Productos publicados", metrics.published], ["Agotados", metrics.soldOut], ["Stock bajo", metrics.lowStock],
  ];
  const recent = [...orders].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, 10);
  return <section className="admin-dashboard">
    <h2>Resumen del negocio</h2>
    <div className="admin-metrics">{cards.map(([label, value]) => <div key={label}><p>{label}</p><strong>{value}</strong></div>)}</div>
    <h2>Últimos pedidos</h2>
    {recent.length ? <ul className="order-history">{recent.map((order) => <li key={order.id}>
      <strong>#{order.order_number} · {order.guest_name}</strong>
      <span>{formatStoreDate(new Date(order.created_at))}</span>
      <span>{orderLabels[order.order_status]} · {paymentLabels[order.payment_status]}</span>
      <strong>{formatPrice(order.total)}</strong>
    </li>)}</ul> : <p>No hay pedidos.</p>}
  </section>;
}
