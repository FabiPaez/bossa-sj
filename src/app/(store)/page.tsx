import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { CatalogNotice, CategoryTile, ProductCard } from "@/components/catalog-ui";
import { getCategories, getProducts } from "@/features/catalog/repository";

export default async function Home() {
  const [categories, featured, newest] = await Promise.all([
    getCategories(), getProducts({ featured: true, limit: 4 }), getProducts({ limit: 4 }),
  ]);
  const roots = categories.state === "ready" ? categories.data.filter((category) => !category.parent_id) : [];
  return (
    <main id="inicio">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">BOSSA · Accesorios de moda</p>
          <h1 id="hero-title">La elegancia<br />en los detalles.</h1>
          <p className="hero-description">Carteras, relojes y anteojos para completar tu estilo.</p>
          <Link className="hero-link" href="/catalogo">Explorar catálogo <ArrowDown size={17} /></Link>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-frame"><span>B</span></div>
          <div className="art-caption">BOSSA / ESTUDIO</div>
        </div>
      </section>
      <section className="collections" id="colecciones">
        <div className="section-heading"><div><p className="eyebrow">La tienda</p><h2>Colecciones</h2></div>
          <Link className="text-link" href="/catalogo">Ver catálogo <ArrowUpRight size={18} /></Link>
        </div>
        {categories.state !== "ready" ? <CatalogNotice state={categories.state} /> :
          roots.length ? <div className="category-grid">{roots.map((category, index) => <CategoryTile key={category.id} category={category} index={index} />)}</div> :
          <p className="catalog-notice">Todavía no hay colecciones publicadas.</p>}
      </section>
      {featured.state === "ready" && featured.data.products.length > 0 && <section className="collections">
        <p className="eyebrow">Selección BOSSA</p><h2>Destacados</h2>
        <div className="product-grid">{featured.data.products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      </section>}
      {newest.state === "ready" && newest.data.products.length > 0 && <section className="collections">
        <p className="eyebrow">Recién llegados</p><h2>Últimos ingresos</h2>
        <div className="product-grid">{newest.data.products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
      </section>}
    </main>
  );
}
