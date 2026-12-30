import type { Metadata } from "next";
import { CatalogPage } from "@/components/catalog-page";
import { parseFilters } from "@/features/catalog/filters";

export const metadata: Metadata = { title: "Catálogo", description: "Explorá el catálogo de accesorios BOSSA.", alternates: { canonical: "/catalogo" } };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <CatalogPage filters={parseFilters(await searchParams)} />;
}
