import { afterEach, describe, expect, it, vi } from "vitest";
import { getProducts } from "../../src/features/catalog/repository";
import { parseFilters } from "../../src/features/catalog/filters";
import type { Category } from "../../src/features/catalog/types";

const mocks = vi.hoisted(() => ({ createClient: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: mocks.createClient }));

const categories: Category[] = [
  { id: "a", name: "Carteras", slug: "carteras", parent_id: null, description: null, image_url: null, sort_order: 0 },
  { id: "b", name: "Bolsos", slug: "bolsos", parent_id: "a", description: null, image_url: null, sort_order: 0 },
];

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe("consulta de catálogo", () => {
  it("recupera el total cuando la página solicitada queda fuera de rango", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.invalid");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "test");
    const query = {
      select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(),
      range: vi.fn().mockResolvedValueOnce({ status: 416, error: { message: "range" } })
        .mockResolvedValueOnce({ count: 15, error: null }),
    };
    mocks.createClient.mockReturnValue({ from: vi.fn().mockReturnValue(query) });
    expect(await getProducts({ filters: parseFilters({ page: "9" }) }))
      .toEqual({ state: "ready", data: { products: [], total: 15 } });
    expect(query.range).toHaveBeenLastCalledWith(0, 0);
  });

  it("informa cuando falta configuración", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    expect(await getProducts()).toEqual({ state: "unconfigured" });
  });

  it("aplica categoría, precios, orden y paginación", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.invalid");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "test");
    const query = {
      select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(), gte: vi.fn().mockReturnThis(),
      lte: vi.fn().mockReturnThis(), order: vi.fn().mockReturnThis(),
      range: vi.fn().mockResolvedValue({ data: [], count: 0, error: null }),
    };
    mocks.createClient.mockReturnValue({ from: vi.fn().mockReturnValue(query) });
    await getProducts({ categories, filters: parseFilters({ category: "carteras", min: "100", max: "500", sort: "price-asc", page: "2" }) });
    expect(query.in).toHaveBeenCalledWith("category_id", ["a", "b"]);
    expect(query.gte).toHaveBeenCalledWith("price", 100);
    expect(query.lte).toHaveBeenCalledWith("price", 500);
    expect(query.order).toHaveBeenCalledWith("price", { ascending: true });
    expect(query.range).toHaveBeenCalledWith(12, 23);
  });
});
