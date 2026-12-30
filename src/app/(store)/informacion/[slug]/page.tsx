import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { informationPages } from "@/features/information/pages";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: informationPages.find((page) => page.slug === slug)?.title || "Información" };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const page = informationPages.find((item) => item.slug === slug);
  if (!page) notFound();
  return <main className="page-container information-page">
    <p className="eyebrow">BOSSA / Información</p>
    <h1>{page.title}</h1>
    <p>{page.content || "Contenido pendiente de definir por BOSSA."}</p>
  </main>;
}
