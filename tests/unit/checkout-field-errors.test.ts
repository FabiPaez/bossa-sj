import { describe, expect, it } from "vitest";
import { checkoutFieldErrors } from "../../src/features/checkout/field-errors";

describe("mensajes del checkout", () => {
  it("asocia los errores al campo correspondiente", () => {
    expect(checkoutFieldErrors([
      { path: ["buyer", "email"], message: "Invalid email" },
      { path: ["address", "city"], message: "Campo obligatorio." },
      { path: ["paymentMethod"], message: "Invalid option" },
    ])).toEqual({
      email: "Ingresá un email válido.",
      city: "Campo obligatorio.",
      paymentMethod: "Elegí un medio de pago.",
    });
  });

  it("omite errores ajenos al formulario y conserva el primer mensaje", () => {
    expect(checkoutFieldErrors([
      { path: ["items", 0, "quantity"], message: "Cantidad" },
      { path: ["buyer", "firstName"], message: "Campo obligatorio." },
      { path: ["buyer", "firstName"], message: "Otro" },
    ])).toEqual({ firstName: "Campo obligatorio." });
  });
});
