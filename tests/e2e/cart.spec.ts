import { expect, test } from "@playwright/test";

test("cantidad táctil y confirmación al vaciar", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("bossa-cart-v1", JSON.stringify({
      state: { items: [{ id: "test", slug: "cartera", name: "Cartera", price: 100, image: null, quantity: 1, stock: 3 }] },
      version: 0,
    }));
  });
  await page.route("**/api/cart/availability", (route) => route.fulfill({
    json: [{ id: "test", name: "Cartera", price: 100, stock_quantity: 3, product_images: [] }],
  }));
  await page.goto("/carrito");
  const increase = page.getByRole("button", { name: "Aumentar cantidad de Cartera" });
  await expect(increase).toBeVisible();
  await increase.click();
  await expect(page.getByRole("group", { name: "Cantidad de Cartera" })).toContainText("2");
  await increase.click();
  await expect(increase).toBeDisabled();
  await page.getByRole("button", { name: "Reducir cantidad de Cartera" }).click();
  await page.getByRole("button", { name: "Vaciar carrito" }).click();
  await page.getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByRole("group", { name: "Cantidad de Cartera" })).toContainText("2");
  await page.getByRole("button", { name: "Vaciar carrito" }).click();
  await page.getByRole("button", { name: "Sí, vaciar" }).click();
  await expect(page.getByText("Tu carrito está vacío.")).toBeVisible();
});

test("carrito vacío ofrece volver al catálogo", async ({ page }) => {
  await page.goto("/carrito");
  await expect(page.getByRole("heading", { name: "Carrito" })).toBeVisible();
  await expect(page.getByText("Tu carrito está vacío.")).toBeVisible();
  await page.getByRole("link", { name: "Explorar catálogo" }).click();
  await expect(page.getByRole("heading", { name: "Catálogo" })).toBeVisible();
});

test("checkout vacío no permite confirmar", async ({ page }) => {
  await page.goto("/checkout");
  await expect(page.getByText("Tu carrito está vacío.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Confirmar pedido" })).toHaveCount(0);
});
