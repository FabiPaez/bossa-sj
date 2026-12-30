import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { getSupabaseProjectUrl } from "@/lib/supabase-url";

const paymentInfoSchema = z.object({
  bank_transfer: z.string().optional(),
  mercadopago_external: z.string().optional(),
  mercadopago_url: z.url().refine((value) => value.startsWith("https://")).optional(),
});
export type PaymentInfo = z.infer<typeof paymentInfoSchema>;

export async function getPaymentInfo(): Promise<PaymentInfo> {
  const url = getSupabaseProjectUrl();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return {};
  const { data, error } = await createClient(url, key).from("store_settings")
    .select("value").eq("key", "payment_instructions").maybeSingle();
  if (error || !data) return {};
  const parsed = paymentInfoSchema.safeParse(data.value);
  return parsed.success ? parsed.data : {};
}
