import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { primaryImage } from "@/features/catalog/filters";
import type { CatalogResult, Category, Product } from "@/features/catalog/types";
import { ProductPlaceholder } from "./product-placeholder";

export function CatalogNotice({ state }: { state: Exclude<CatalogResult<unknown>["state"], "ready"> }) {
  return <p className="catalog-notice" role="status">
    {state === "unconfigured" ? "El catálogo estará disponible cuando se conecte la tienda." : "No pudimos cargar el catálogo. Intentá nuevamente más tarde."}
  </p>;
}

export function ProductCard({ product }: { product: Product }) {
  const image = primaryImage(product);
  return (
    <article className="product-card">
      <Link href={`/productos/${product.slug}`}>
        <div className="product-image">
          {image ? <ProductPhoto src={image.public_url} alt={image.alt_text || product.name} /> : <ProductPlaceholder />}
          {product.stock_quantity === 0 && <span className="sold-out">Agotado</span>}
        </div>
        <h3>{product.name}</h3>
        <p className="price">{formatPrice(product.price)} {product.compare_at_price && product.compare_at_price > product.price ? <del>{formatPrice(product.compare_at_price)}</del> : null}</p>
      </Link>
    </article>
  );
}

export function ProductPhoto({ src, alt, eager = false }: { src: string; alt: string; eager?: boolean }) {
  // R2 delivers the stored image directly, including when a custom domain is used.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" width={800} height={1000} />;
}

export function CategoryTile({ category, index }: { category: Category; index: number }) {
  return <Link className="category-tile" href={`/categorias/${category.slug}`}>
    {category.image_url ? <ProductPhoto src={category.image_url} alt="" /> : <span className="category-number">{String(index + 1).padStart(2, "0")}</span>}
    <span className="category-label">{category.name} <ArrowUpRight size={20} /></span>
  </Link>;
}
