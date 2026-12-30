import { expect, test } from "@playwright/test";

test("menú táctil y navegación en pantalla estrecha", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await page.getByRole("button", { name: "Abrir menú" }).click();
  await expect(page.getByRole("navigation", { name: "Navegación móvil" })).toBeVisible();
  await page.getByRole("navigation", { name: "Navegación móvil" }).getByRole("link", { name: "Catálogo" }).click();
  await expect(page.getByRole("heading", { name: "Catálogo" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Abrir menú" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("catálogo adaptable en orientación horizontal", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/catalogo");
  await expect(page.getByRole("searchbox", { name: "Buscar por nombre" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(844);
});

test("aviso de pérdida de conexión y recuperación", async ({ page, context }) => {
  await page.goto("/");
  await context.setOffline(true);
  await expect(page.getByText("Sin conexión. Reconectate para continuar.")).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText("Sin conexión. Reconectate para continuar.")).toHaveCount(0);
});
