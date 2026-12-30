import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGallery } from "@/components/product-gallery";
import { AddToCart } from "@/components/add-to-cart";
import { CatalogNotice, ProductCard } from "@/components/catalog-ui";
import { getCategories, getProduct, getProducts } from "@/features/catalog/repository";
import { formatPrice } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await getProduct((await params).slug);
  if (result.state !== "ready" || !result.data) return { title: "Producto" };
  const product = result.data;
  const image = product.product_images.find((item) => item.is_primary) || product.product_images[0];
  return {
    title: product.name, description: product.description.slice(0, 160),
    alternates: { canonical: `/productos/${product.slug}` },
    openGraph: { title: product.name, description: product.description.slice(0, 160), images: image ? [image.public_url] : [] },
  };
}

export default async function Page({ params }: Props) {
  const result = await getProduct((await params).slug);
  if (result.state !== "ready") return <main className="page-container"><CatalogNotice state={result.state} /></main>;
  if (!result.data) notFound();
  const product = result.data;
  const [categories, related] = await Promise.all([
    getCategories(), getProducts({ categoryId: product.category_id, excludeId: product.id, limit: 4 }),
  ]);
  const category = categories.state === "ready" ? categories.data.find((item) => item.id === product.category_id) : null;
  const schema = {
    "@context": "https://schema.org", "@type": "Product", name: product.name, description: product.description,
    sku: product.sku, image: product.product_images.map((image) => image.public_url),
    offers: { "@type": "Offer", priceCurrency: "ARS", price: product.price, availability: `https://schema.org/${product.stock_quantity > 0 ? "InStock" : "OutOfStock"}` },
  };
  return <main className="page-container">
    <nav className="breadcrumbs" aria-label="Ruta de navegación">
      <Link href="/catalogo">Catálogo</Link><span>/</span>
      {category && <><Link href={`/categorias/${category.slug}`}>{category.name}</Link><span>/</span></>}
      <span>{product.name}</span>
    </nav>
    <section className="product-detail">
      <ProductGallery images={product.product_images} name={product.name} />
      <div className="product-info">
        <p className="eyebrow">{category?.name || "BOSSA"}</p>
        <h1>{product.name}</h1>
        <p className="detail-price">{formatPrice(product.price)} {product.compare_at_price && product.compare_at_price > product.price ? <del>{formatPrice(product.compare_at_price)}</del> : null}</p>
        <p className="stock-label">{product.stock_quantity > 0 ? `Disponible · ${product.stock_quantity} unidades` : "Agotado"}</p>
        <AddToCart product={product} />
        <p className="description">{product.description}</p>
        <p className="sku">SKU · {product.sku}</p>
      </div>
    </section>
    {related.state === "ready" && related.data.products.length > 0 && <section className="related">
      <p className="eyebrow">También te puede interesar</p><h2>Productos relacionados</h2>
      <div className="product-grid">{related.data.products.map((item) => <ProductCard key={item.id} product={item} />)}</div>
    </section>}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
  </main>;
}
