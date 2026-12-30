import { dashboardMetrics, stockAlerts } from "@/features/admin/dashboard";
import type { AdminOrder, AdminProduct, PublishedCatalogSummary } from "@/features/admin/types";
import { orderLabels, paymentLabels } from "@/features/customer/order-labels";
import { formatPrice, formatStoreDate } from "@/lib/format";

export function AdminDashboard({ orders, products, catalogSummary, onSelectProduct, onSelectOrder }: {
  orders: AdminOrder[]; products: AdminProduct[]; onSelectProduct?: (id: string) => void; onSelectOrder?: (id: string) => void;
  catalogSummary?: PublishedCatalogSummary;
}) {
  const metrics = dashboardMetrics(orders, products);
  const catalog = catalogSummary ?? metrics;
  const alerts = stockAlerts(products);
  const cards = [
    ["Pedidos totales", metrics.orders], ["Pendientes", metrics.pending], ["Confirmados", metrics.confirmed],
    ["Importe solicitado", formatPrice(metrics.requested)], ["Importe cobrado", formatPrice(metrics.paid)],
    ["Productos publicados", catalog.published], ["Agotados", catalog.soldOut], ["Stock bajo", catalog.lowStock],
  ];
  const recent = [...orders].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, 10);
  return <section className="admin-dashboard">
    <h2>Resumen del negocio</h2>
    <div className="admin-metrics">{cards.map(([label, value]) => <div key={label}><p>{label}</p><strong>{value}</strong></div>)}</div>
    <h2>Alertas de stock</h2>
    {alerts.length ? <ul className="order-history">{alerts.map((product) => <li key={product.id}>
      <strong>{product.name} · {product.sku}</strong>
      <span>{product.stock_quantity === 0 ? "Agotado" : `${product.stock_quantity} unidades disponibles`}</span>
      {onSelectProduct && <button type="button" onClick={() => onSelectProduct(product.id)}>Editar {product.name}</button>}
    </li>)}</ul> : <p>No hay productos publicados con stock bajo.</p>}
    <h2>Últimos pedidos</h2>
    {recent.length ? <ul className="order-history">{recent.map((order) => <li key={order.id}>
      <strong>#{order.order_number} · {order.guest_name}</strong>
      <span>{formatStoreDate(new Date(order.created_at))}</span>
      <span>{orderLabels[order.order_status]} · {paymentLabels[order.payment_status]}</span>
      <strong>{formatPrice(order.total)}</strong>
      {onSelectOrder && <button type="button" onClick={() => onSelectOrder(order.id)}>Ver pedido #{order.order_number}</button>}
    </li>)}</ul> : <p>No hay pedidos.</p>}
  </section>;
}
