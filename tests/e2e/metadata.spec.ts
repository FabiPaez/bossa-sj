import { expect, test } from "@playwright/test";

test("metadatos e información de la tienda", async ({ page, request }) => {
  await page.goto("/catalogo");
  await expect(page).toHaveTitle("Catálogo | BOSSA");
  await expect(page.locator("html")).toHaveAttribute("lang", "es-AR");
  await page.getByRole("link", { name: "Nosotros", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Nosotros" })).toBeVisible();
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("User-Agent");
});
