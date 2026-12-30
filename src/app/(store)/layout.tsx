import { connection } from "next/server";
import { StoreHeader } from "@/components/store-header";
import { StoreFooter } from "@/components/store-footer";
import { getCategories } from "@/features/catalog/repository";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const result = await getCategories();
  const categories = result.state === "ready" ? result.data : [];
  return (
    <>
      <StoreHeader categories={categories.filter((category) => !category.parent_id)} />
      {children}
      <StoreFooter />
    </>
  );
}
