import { z } from "zod";

const requiredText = (label: string) => z.string().trim().min(1, `Completá ${label}.`);

export const profileSchema = z.object({
  first_name: requiredText("el nombre"),
  last_name: requiredText("el apellido"),
  phone: z.string().trim(),
});

export const addressSchema = z.object({
  full_name: requiredText("el nombre completo"),
  phone: requiredText("el teléfono"),
  street: requiredText("la calle"),
  number: requiredText("el número"),
  apartment: z.string().trim(),
  city: requiredText("la localidad"),
  province: requiredText("la provincia"),
  postal_code: requiredText("el código postal"),
  references_text: z.string().trim(),
  is_default: z.boolean(),
});
