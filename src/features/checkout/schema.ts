import { z } from "zod";

const text = z.string().trim().min(1, "Campo obligatorio.").max(200);
export const checkoutSchema = z.object({
  requestId: z.uuid(),
  items: z.array(z.object({ productId: z.uuid(), quantity: z.number().int().min(1).max(999) })).min(1).max(100),
  buyer: z.object({
    firstName: text, lastName: text, email: z.email(), phone: text,
  }),
  address: z.object({
    province: text, city: text, street: text, number: text,
    apartment: z.string().trim().max(100), postalCode: text,
    references: z.string().trim().max(1000),
  }),
  paymentMethod: z.enum(["MERCADOPAGO_EXTERNAL", "BANK_TRANSFER"]),
}).refine((value) => new Set(value.items.map((item) => item.productId)).size === value.items.length, {
  message: "Hay productos repetidos.",
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type OrderReceipt = { order_number: number; total: number };
