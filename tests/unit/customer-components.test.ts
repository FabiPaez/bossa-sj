import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProfileForm } from "../../src/components/customer/profile-form";
import { AddressForm } from "../../src/components/customer/address-form";
import { OrderHistory } from "../../src/components/customer/order-history";

describe("presentación de cliente", () => {
  it("precarga el perfil y ofrece campos etiquetados", () => {
    const html = renderToStaticMarkup(createElement(ProfileForm, {
      profile: { first_name: "Ana", last_name: "Pérez", phone: "" },
      onSave: async () => {},
    }));
    expect(html).toContain('value="Ana"');
    expect(html).toContain('type="tel"');
    expect(html).toContain("Guardar cambios");
  });

  it("representa la dirección predeterminada", () => {
    const html = renderToStaticMarkup(createElement(AddressForm, {
      address: {
        full_name: "Ana Pérez", phone: "", street: "Belgrano", number: "123",
        apartment: "", city: "La Plata", province: "Buenos Aires", postal_code: "1900",
        references_text: "", is_default: true,
      },
      onSave: async () => {},
    }));
    expect(html).toContain('value="La Plata"');
    expect(html).toContain('checked=""');
  });

  it("muestra el estado vacío del historial", () => {
    expect(renderToStaticMarkup(createElement(OrderHistory, { orders: [] }))).toContain("Todavía no hay pedidos");
  });

  it("presenta estados comerciales y financieros por separado", () => {
    const html = renderToStaticMarkup(createElement(OrderHistory, { orders: [{
      id: "1", order_number: 12, created_at: "2026-12-30T12:00:00Z", total: 125000,
      order_status: "PREPARING", payment_status: "PAID",
    }] }));
    expect(html).toContain("En preparación");
    expect(html).toContain("Pagado");
    expect(html).toContain("125.000,00");
  });
});
