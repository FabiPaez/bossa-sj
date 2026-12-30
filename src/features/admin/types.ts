import type { Category, Product, ProductImage } from "@/features/catalog/types";
import type { OrderSummary } from "@/features/customer/types";

export type AdminCategory = Category & { is_active: boolean };
export type AdminProduct = Product & { status: "DRAFT" | "PUBLISHED" | "ARCHIVED" };
export type PublishedCatalogSummary = { published: number; soldOut: number; lowStock: number };
export type ProductEdit = {
  sku: string; name: string; slug: string; description: string; price: number;
  compare_at_price: number | null; category_id: string; stock_quantity: number;
  is_featured: boolean; status: AdminProduct["status"]; product_images: ProductImage[];
};
export type CategoryEdit = {
  name: string; slug: string; description: string; image_url: string; parent_id: string | null;
  is_active: boolean; sort_order: number;
};
export type AdminOrder = OrderSummary & {
  guest_name: string; guest_email: string; payment_method: "MERCADOPAGO_EXTERNAL" | "BANK_TRANSFER";
  items: { product_name_snapshot: string; sku_snapshot: string; quantity: number; unit_price: number }[];
};
