import { expect, test } from "@playwright/test";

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
