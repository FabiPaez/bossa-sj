import type { ComponentProps } from "react";
import { getCategories, getProducts, getPublishedCatalogSummary } from "@/features/catalog/repository";
import { AdminWorkspace } from "./workspace";

type WorkspaceProps = Omit<ComponentProps<typeof AdminWorkspace>, "catalogSummary" | "products" | "categories">;
const previewSize = 100;

export async function WorkspaceWithCatalog(props: WorkspaceProps) {
  const [summary, categories, products] = await Promise.all([
    getPublishedCatalogSummary(), getCategories(), getProducts({ limit: previewSize }),
  ]);
  if (categories.state !== "ready" || products.state !== "ready") {
    return <p role="status">No se pudo cargar el catálogo publicado. Intentá nuevamente más tarde.</p>;
  }
  return <>
    {summary.state !== "ready" && <p role="status">No se pudo actualizar el resumen del catálogo publicado.</p>}
    {products.data.total > previewSize && <p role="status">Se muestran los {previewSize} productos publicados más recientes de {products.data.total}.</p>}
    <AdminWorkspace {...props}
      categories={categories.data.map((category) => ({ ...category, is_active: true }))}
      products={products.data.products.map((product) => ({ ...product, status: "PUBLISHED" }))}
      catalogSummary={summary.state === "ready" ? summary.data : undefined} />
  </>;
}
