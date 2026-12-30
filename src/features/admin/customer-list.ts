import type { CustomerProfile, OrderSummary } from "../customer/types";

export type AdminCustomer = CustomerProfile & { id: string; email: string; orders: OrderSummary[] };

export function filterAdminCustomers(customers: AdminCustomer[], search: string) {
  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es-AR");
  const query = normalize(search.trim());
  return customers.filter((customer) => !query || normalize(`${customer.first_name} ${customer.last_name} ${customer.email}`).includes(query));
}
