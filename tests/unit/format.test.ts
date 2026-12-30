import { describe, expect, it } from "vitest";
import { formatPrice, formatStoreDate } from "../../src/lib/format";

describe("formato argentino", () => {
  it("formatea precios en pesos", () => {
    expect(formatPrice(125000)).toMatch(/125\.000,00/);
  });
  it("usa la fecha de Buenos Aires", () => {
    expect(formatStoreDate(new Date("2026-12-30T01:00:00Z"))).toBe("29/12/2026");
  });
});
