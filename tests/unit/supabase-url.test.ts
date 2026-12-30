import { describe, expect, it } from "vitest";
import { normalizeSupabaseProjectUrl } from "../../src/lib/supabase-url";

describe("URL base del catálogo", () => {
  it("conserva la URL del proyecto sin barra final", () => {
    expect(normalizeSupabaseProjectUrl("https://example.supabase.co/")).toBe("https://example.supabase.co");
  });

  it("elimina sufijos REST repetidos antes de crear el cliente", () => {
    expect(normalizeSupabaseProjectUrl("https://example.supabase.co/rest/v1/rest/v1/"))
      .toBe("https://example.supabase.co");
  });

  it("informa cuando falta la URL o no es válida", () => {
    expect(normalizeSupabaseProjectUrl(undefined)).toBeNull();
    expect(normalizeSupabaseProjectUrl("sin url")).toBeNull();
  });
});
