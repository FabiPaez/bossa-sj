import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CheckoutSummary } from "../../src/components/checkout-summary";

const items = [{ id: "1", slug: "cartera", name: "Cartera", price: 125000, image: null, quantity: 2, stock: 3 }];

describe("resumen de checkout", () => {
  it("muestra cantidad, precio unitario e importe de línea", () => {
    const html = renderToStaticMarkup(createElement(CheckoutSummary, { items, canEdit: true }));
    expect(html).toContain("Cartera");
    expect(html).toContain("125.000,00");
    expect(html).toContain("250.000,00");
    expect(html).toContain("Editar carrito");
  });

  it("omite la edición durante una confirmación pendiente", () => {
    const html = renderToStaticMarkup(createElement(CheckoutSummary, { items, canEdit: false }));
    expect(html).not.toContain("Editar carrito");
  });
});
