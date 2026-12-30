import { createClient } from "@supabase/supabase-js";
import { checkoutSchema } from "@/features/checkout/schema";
import { getSupabaseProjectUrl } from "@/lib/supabase-url";

export async function POST(request: Request) {
  const url = getSupabaseProjectUrl();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return Response.json({ error: "La tienda todavía no está conectada." }, { status: 503 });
  let body: unknown;
  try { body = await request.json(); } catch {
    return Response.json({ error: "Datos inválidos." }, { status: 400 });
  }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Revisá los datos del pedido." }, { status: 400 });
  const input = parsed.data;
  const db = createClient(url, key);
  const { data, error } = await db.rpc("create_store_order", {
    p_request_id: input.requestId, p_items: input.items,
    p_name: `${input.buyer.firstName} ${input.buyer.lastName}`,
    p_email: input.buyer.email, p_phone: input.buyer.phone,
    p_address: input.address, p_payment_method: input.paymentMethod,
  });
  if (error) {
    if (error.message.includes("Stock no disponible")) {
      return Response.json({ error: "Cambió la disponibilidad de un producto. Revisá el carrito." }, { status: 409 });
    }
    return Response.json({ error: "No se pudo confirmar el pedido. Reintentá la misma operación." }, { status: 503 });
  }
  const receipt = Array.isArray(data) ? data[0] : null;
  if (!receipt) return Response.json({ error: "No se recibió la confirmación." }, { status: 503 });
  return Response.json({ order_number: receipt.order_number, total: receipt.total });
}
