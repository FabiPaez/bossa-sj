export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id: string | null;
  sort_order: number;
};

export type ProductImage = {
  id: string;
  public_url: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compare_at_price: number | null;
  category_id: string;
  stock_quantity: number;
  is_featured: boolean;
  created_at: string;
  product_images: ProductImage[];
};

export type CatalogResult<T> =
  | { state: "ready"; data: T }
  | { state: "unconfigured" | "error" };
