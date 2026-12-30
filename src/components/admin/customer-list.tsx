import type { CustomerProfile, OrderSummary } from "@/features/customer/types";
import { formatPrice, formatStoreDate } from "@/lib/format";

export type AdminCustomer = CustomerProfile & { id: string; email: string; orders: OrderSummary[] };

export function CustomerList({ customers }: { customers: AdminCustomer[] }) {
  if (!customers.length) return <p>No hay clientes registrados.</p>;
  return <div className="admin-customer-list">{customers.map((customer) => <details key={customer.id} className="admin-section">
    <summary>{customer.first_name} {customer.last_name} · {customer.email}</summary>
    <p>Teléfono · {customer.phone || "Sin indicar"}</p>
    {customer.orders.length ? <ul className="order-history">{customer.orders.map((order) => <li key={order.id}>
      <span>#{order.order_number} · {formatStoreDate(new Date(order.created_at))}</span><strong>{formatPrice(order.total)}</strong>
    </li>)}</ul> : <p>Sin pedidos.</p>}
  </details>)}</div>;
}
