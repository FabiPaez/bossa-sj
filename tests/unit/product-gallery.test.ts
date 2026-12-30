import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProductGallery } from "../../src/components/product-gallery";

describe("galería de producto", () => {
  it("presenta primero la foto principal y anuncia su posición", () => {
    const images = [
      { id: "2", public_url: "/segunda.png", alt_text: "Segunda", sort_order: 0, is_primary: false },
      { id: "1", public_url: "/principal.png", alt_text: "Principal", sort_order: 1, is_primary: true },
    ];
    const html = renderToStaticMarkup(createElement(ProductGallery, { images, name: "Cartera" }));
    expect(html).toContain("Foto 1 de 2");
    expect(html).toContain('aria-label="Foto siguiente"');
    expect(html.indexOf("/principal.png")).toBeLessThan(html.indexOf("/segunda.png"));
  });

  it("muestra un estado vacío sin controles", () => {
    const html = renderToStaticMarkup(createElement(ProductGallery, { images: [], name: "Cartera" }));
    expect(html).toContain("Imagen provisional BOSSA");
    expect(html).not.toContain("Foto siguiente");
  });
});
