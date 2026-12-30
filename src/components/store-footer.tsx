import Link from "next/link";
import { informationPages } from "@/features/information/pages";

export function StoreFooter() {
  return <footer className="site-footer">
    <div><Link className="wordmark" href="/">BOSSA</Link><p>Argentina · ARS</p></div>
    <nav className="footer-links" aria-label="Información de la tienda">
      {informationPages.map((page) => <Link key={page.slug} href={`/informacion/${page.slug}`}>{page.title}</Link>)}
    </nav>
  </footer>;
}
