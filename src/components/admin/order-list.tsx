"use client";

import { useState } from "react";
import { filterAdminOrders, type AdminOrderFilters } from "@/features/admin/order-list";
import type { AdminOrder } from "@/features/admin/types";
import { orderLabels, paymentLabels } from "@/features/customer/order-labels";
import { formatPrice } from "@/lib/format";

const initialFilters: AdminOrderFilters = { query: "", status: "ALL", payment: "ALL" };

export function AdminOrderList({ orders, selected, onSelect }: {
  orders: AdminOrder[]; selected: string | null; onSelect: (id: string) => void;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const visible = filterAdminOrders(orders, filters);
  return <div>
    <div className="admin-fields">
      <label className="admin-field">Buscar pedido<input type="search" placeholder="Número o nombre"
        value={filters.query} onChange={(event) => setFilters({ ...filters, query: event.target.value })} /></label>
      <label className="admin-field">Estado del pedido<select value={filters.status}
        onChange={(event) => setFilters({ ...filters, status: event.target.value as AdminOrderFilters["status"] })}>
        <option value="ALL">Todos</option>
        {Object.entries(orderLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <label className="admin-field">Estado del pago<select value={filters.payment}
        onChange={(event) => setFilters({ ...filters, payment: event.target.value as AdminOrderFilters["payment"] })}>
        <option value="ALL">Todos</option>
        {Object.entries(paymentLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
    </div>
    <p role="status">{visible.length} de {orders.length} pedidos</p>
    <button type="button" className="inline-link" onClick={() => setFilters(initialFilters)}>Limpiar filtros</button>
    {visible.length ? <div className="admin-list">{visible.map((order) => <button key={order.id} type="button"
      aria-pressed={selected === order.id} onClick={() => onSelect(order.id)}>
      #{order.order_number} · {order.guest_name} · {orderLabels[order.order_status]} · {formatPrice(order.total)}
    </button>)}</div> : <p>No hay pedidos que coincidan con los filtros.</p>}
  </div>;
}
