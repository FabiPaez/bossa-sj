import type { Metadata } from "next";
import { CartPage } from "@/components/cart-page";

export const metadata: Metadata = { title: "Carrito", robots: { index: false } };
export default function Page() {
  return <main className="page-container"><div className="page-intro"><p className="eyebrow">BOSSA / Compra</p><h1>Carrito</h1></div><CartPage /></main>;
}
