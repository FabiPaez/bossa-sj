import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { getPaymentInfo } from "@/features/checkout/payment-info";

export const metadata: Metadata = { title: "Finalizar compra", robots: { index: false } };
export default async function Page() {
  const paymentInfo = await getPaymentInfo();
  return <main className="page-container"><div className="page-intro"><p className="eyebrow">BOSSA / Compra</p><h1>Finalizar compra</h1></div><CheckoutForm paymentInfo={paymentInfo} /></main>;
}
