import type { ComponentProps } from "react";
import { getPublishedCatalogSummary } from "@/features/catalog/repository";
import { AdminWorkspace } from "./workspace";

type WorkspaceProps = Omit<ComponentProps<typeof AdminWorkspace>, "catalogSummary">;

export async function WorkspaceWithCatalog(props: WorkspaceProps) {
  const summary = await getPublishedCatalogSummary();
  return <>
    {summary.state !== "ready" && <p role="status">No se pudo actualizar el resumen del catálogo publicado.</p>}
    <AdminWorkspace {...props} catalogSummary={summary.state === "ready" ? summary.data : undefined} />
  </>;
}
