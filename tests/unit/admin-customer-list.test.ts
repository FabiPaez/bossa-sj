import { describe, expect, it } from "vitest";
import { filterAdminCustomers, type AdminCustomer } from "../../src/features/admin/customer-list";

const customers: AdminCustomer[] = [
  { id: "1", first_name: "Inés", last_name: "Pérez", email: "ines@example.com", phone: "", orders: [] },
  { id: "2", first_name: "Juan", last_name: "López", email: "juan@example.com", phone: "", orders: [] },
];

describe("búsqueda comercial de clientes", () => {
  it("busca nombres sin distinguir tildes o mayúsculas", () => {
    expect(filterAdminCustomers(customers, " INES PEREZ ").map((customer) => customer.id)).toEqual(["1"]);
  });
  it("busca por correo y conserva todos con búsqueda vacía", () => {
    expect(filterAdminCustomers(customers, "juan@").map((customer) => customer.id)).toEqual(["2"]);
    expect(filterAdminCustomers(customers, " ")).toHaveLength(2);
    expect(filterAdminCustomers(customers, "inexistente")).toEqual([]);
  });
});
