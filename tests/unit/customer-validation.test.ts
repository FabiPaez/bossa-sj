import { describe, expect, it } from "vitest";
import { addressSchema, profileSchema } from "../../src/features/customer/validation";
import { orderLabels, paymentLabels } from "../../src/features/customer/order-labels";

describe("datos de cliente", () => {
  it("normaliza nombres y admite teléfono opcional en el perfil", () => {
    expect(profileSchema.parse({ first_name: " Ana ", last_name: " Pérez ", phone: "" }))
      .toEqual({ first_name: "Ana", last_name: "Pérez", phone: "" });
  });
  it("indica los campos de dirección obligatorios", () => {
    const result = addressSchema.safeParse({
      full_name: "", phone: "", street: "", number: "", apartment: "",
      city: "", province: "", postal_code: "", references_text: "", is_default: false,
    });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues.map((issue) => issue.path[0])).toContain("postal_code");
  });
  it("conserva estados de pedido y pago separados", () => {
    expect(orderLabels.PENDING).toBe("Pendiente");
    expect(paymentLabels.PAID).toBe("Pagado");
  });
});
