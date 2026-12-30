import { z } from "zod";
import { getProducts } from "@/features/catalog/repository";

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Datos inválidos." }, { status: 400 }); }
  const parsed = z.array(z.uuid()).min(1).max(100).safeParse(body);
  if (!parsed.success) return Response.json({ error: "Datos inválidos." }, { status: 400 });
  const result = await getProducts({ ids: parsed.data, limit: parsed.data.length });
  if (result.state !== "ready") return Response.json({ error: "No se pudo actualizar la disponibilidad." }, { status: 503 });
  return Response.json(result.data.products);
}
