import { expect, test } from "@playwright/test";

test("inicio y navegación adaptable", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("La eleganciaen los detalles.");
  await page.getByRole("link", { name: "Explorar catálogo" }).click();
  await expect(page.getByRole("heading", { name: "Catálogo" })).toBeVisible();
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(fits).toBe(true);
});

test("filtros conservan parámetros al consultar", async ({ page }) => {
  await page.goto("/catalogo");
  await page.getByRole("searchbox", { name: "Buscar por nombre" }).fill("cartera");
  await page.getByLabel("Ordenar").selectOption("price-asc");
  await page.getByRole("button", { name: "Aplicar filtros" }).click();
  await expect(page).toHaveURL(/q=cartera/);
  await expect(page.getByLabel("Ordenar")).toHaveValue("price-asc");
});

test("manifest e iconos disponibles", async ({ request }) => {
  const response = await request.get("/manifest.webmanifest");
  expect(response.ok()).toBe(true);
  const manifest = await response.json();
  expect(manifest.name).toBe("BOSSA");
  for (const icon of manifest.icons) {
    expect((await request.get(icon.src)).ok()).toBe(true);
  }
});
