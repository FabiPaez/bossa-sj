import { describe, expect, it } from "vitest";
import { checkoutSchema } from "../../src/features/checkout/schema";

const valid = {
  requestId: "550e8400-e29b-41d4-a716-446655440000",
  items: [{ productId: "550e8400-e29b-41d4-a716-446655440001", quantity: 2 }],
  buyer: { firstName: "Ana", lastName: "Pérez", email: "ana@example.com", phone: "123456789" },
  address: { province: "Buenos Aires", city: "La Plata", street: "Belgrano", number: "123",
    apartment: "", postalCode: "1900", references: "" },
  paymentMethod: "BANK_TRANSFER",
};

describe("datos de checkout", () => {
  it("acepta una compra como invitado", () => {
    expect(checkoutSchema.safeParse(valid).success).toBe(true);
  });
  it("rechaza cantidades inválidas y productos repetidos", () => {
    expect(checkoutSchema.safeParse({ ...valid, items: [{ ...valid.items[0], quantity: 0 }] }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...valid, items: [...valid.items, ...valid.items] }).success).toBe(false);
  });
  it("requiere dirección y medio de pago", () => {
    expect(checkoutSchema.safeParse({ ...valid, address: { ...valid.address, city: "" } }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...valid, paymentMethod: "CARD" }).success).toBe(false);
  });
});
