"use client";

import { useState } from "react";
import { filterAdminCustomers, type AdminCustomer } from "@/features/admin/customer-list";
import { formatPrice, formatStoreDate } from "@/lib/format";

export type { AdminCustomer } from "@/features/admin/customer-list";

export function CustomerList({ customers }: { customers: AdminCustomer[] }) {
  const [search, setSearch] = useState("");
  const visible = filterAdminCustomers(customers, search);
  if (!customers.length) return <p>No hay clientes registrados.</p>;
  return <div>
    <label className="admin-field">Buscar cliente<input type="search" value={search}
      onChange={(event) => setSearch(event.target.value)} placeholder="Nombre o correo" /></label>
    <p role="status">{visible.length} de {customers.length} clientes</p>
    {visible.length ? <div className="admin-customer-list">{visible.map((customer) => <details key={customer.id} className="admin-section">
    <summary>{customer.first_name} {customer.last_name} · {customer.email}</summary>
    <p>Teléfono · {customer.phone || "Sin indicar"}</p>
    {customer.orders.length ? <ul className="order-history">{customer.orders.map((order) => <li key={order.id}>
      <span>#{order.order_number} · {formatStoreDate(new Date(order.created_at))}</span><strong>{formatPrice(order.total)}</strong>
    </li>)}</ul> : <p>Sin pedidos.</p>}
    </details>)}</div> : <p>No hay clientes que coincidan con la búsqueda.</p>}
  </div>;
}
