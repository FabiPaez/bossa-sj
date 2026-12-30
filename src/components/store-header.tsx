"use client";

import Link from "next/link";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/features/cart/store";
import { useState } from "react";
import type { Category } from "@/features/catalog/types";

export function StoreHeader({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const count = useCart((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="wordmark" href="/" aria-label="BOSSA, inicio" onClick={() => setOpen(false)}>BOSSA</Link>
        <nav className="desktop-nav" aria-label="Navegación principal">
          <Link href="/catalogo">Catálogo</Link>
          {categories.map((category) => <Link key={category.id} href={`/categorias/${category.slug}`}>{category.name}</Link>)}
        </nav>
        <div className="header-actions">
          <Link className="icon-button" href="/catalogo#buscar" aria-label="Buscar productos"><Search size={21} /></Link>
          <Link className="icon-button cart-icon" href="/carrito" aria-label={`Carrito, ${count} unidades`}><ShoppingBag size={21} />{count > 0 && <span>{count}</span>}</Link>
          <button className="icon-button mobile-toggle" type="button" aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpen(!open)}>
            {open ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>
      {open && <nav id="mobile-navigation" className="mobile-navigation" aria-label="Navegación móvil">
        <Link href="/catalogo" onClick={() => setOpen(false)}>Catálogo</Link>
        {categories.map((category) => <Link key={category.id} href={`/categorias/${category.slug}`} onClick={() => setOpen(false)}>{category.name}</Link>)}
      </nav>}
    </header>
  );
}
