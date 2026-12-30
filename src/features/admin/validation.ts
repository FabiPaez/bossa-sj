import { z } from "zod";

const name = z.string().trim().min(1, "Campo obligatorio.").max(200);
const slug = z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usá letras minúsculas, números y guiones.");

export const productEditSchema = z.object({
  sku: name, name, slug, description: z.string().trim(),
  price: z.number().positive("El precio debe ser mayor a cero."),
  compare_at_price: z.number().positive().nullable(),
  category_id: z.uuid("Elegí una categoría."),
  stock_quantity: z.number().int().nonnegative("El stock debe ser mayor o igual a cero."),
  is_featured: z.boolean(), status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  product_images: z.array(z.object({
    id: z.string(), public_url: z.string(), alt_text: z.string(), sort_order: z.number(), is_primary: z.boolean(),
  })).max(8, "Se permiten hasta 8 fotografías."),
}).refine((value) => value.status !== "PUBLISHED" || value.product_images.length > 0, {
  message: "Agregá al menos una fotografía para publicar.", path: ["product_images"],
}).refine((value) => value.product_images.length === 0 || value.product_images.filter((image) => image.is_primary).length === 1, {
  message: "Elegí una fotografía principal.", path: ["product_images"],
});

export const categoryEditSchema = z.object({
  name, slug, description: z.string().trim(), image_url: z.string().trim(),
  parent_id: z.uuid().nullable(), is_active: z.boolean(), sort_order: z.number().int(),
});
