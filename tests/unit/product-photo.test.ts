import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProductPhoto } from "../../src/components/product-photo";

describe("fotografías del catálogo", () => {
  it("presenta la fotografía con texto alternativo y carga diferida", () => {
    const html = renderToStaticMarkup(createElement(ProductPhoto, { src: "/cartera.webp", alt: "Cartera" }));
    expect(html).toContain('alt="Cartera"');
    expect(html).toContain('loading="lazy"');
  });

  it("muestra la ilustración cuando falta la URL", () => {
    const html = renderToStaticMarkup(createElement(ProductPhoto, { src: "", alt: "Cartera" }));
    expect(html).toContain("Imagen provisional BOSSA");
  });
});
