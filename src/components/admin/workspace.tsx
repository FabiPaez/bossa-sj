"use client";

import { useState } from "react";
import { AdminDashboard } from "./dashboard";
import { ProductEditor } from "./product-editor";
import { AdminProductList } from "./product-list";
import { CategoryEditor } from "./category-editor";
import { OrderEditor, type OrderUpdate } from "./order-editor";
import { AdminOrderList } from "./order-list";
import { CustomerList, type AdminCustomer } from "./customer-list";
import { PaymentSettings } from "./payment-settings";
import type { AdminCategory, AdminOrder, AdminProduct, CategoryEdit, ProductEdit, PublishedCatalogSummary } from "@/features/admin/types";
import type { ProductImage } from "@/features/catalog/types";
import type { PaymentInfo } from "@/features/checkout/payment-info";

type Tab = "Resumen" | "Productos" | "Categorías" | "Pedidos" | "Clientes" | "Pagos";
const tabs: Tab[] = ["Resumen", "Productos", "Categorías", "Pedidos", "Clientes", "Pagos"];
const emptyProduct: ProductEdit = {
  sku: "", name: "", slug: "", description: "", price: 0, compare_at_price: null,
  category_id: "", stock_quantity: 0, is_featured: false, status: "DRAFT", product_images: [],
};
const emptyCategory: CategoryEdit = {
  name: "", slug: "", description: "", image_url: "", parent_id: null, is_active: true, sort_order: 0,
};

export function AdminWorkspace({ products, categories, orders, customers, payments, actions, catalogSummary }: {
  products: AdminProduct[]; categories: AdminCategory[]; orders: AdminOrder[]; customers: AdminCustomer[]; payments: PaymentInfo;
  catalogSummary?: PublishedCatalogSummary;
  actions: {
    saveProduct: (id: string | undefined, product: ProductEdit) => Promise<void>;
    uploadImages: (productId: string | undefined, files: File[]) => Promise<ProductImage[]>;
    saveCategory: (id: string | undefined, category: CategoryEdit) => Promise<void>;
    deleteCategory: (id: string) => Promise<void>;
    updateOrder: (id: string, update: OrderUpdate) => Promise<void>;
    savePayments: (value: PaymentInfo) => Promise<void>;
  };
}) {
  const [tab, setTab] = useState<Tab>("Resumen");
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const product = products.find((item) => item.id === selected);
  const category = categories.find((item) => item.id === selected);
  const order = orders.find((item) => item.id === selected);
  async function deleteCategory(id: string) {
    if (products.some((item) => item.category_id === id) || categories.some((item) => item.parent_id === id)) {
      setMessage("La categoría tiene productos o subcategorías asociados."); return;
    }
    if (!window.confirm("¿Eliminar esta categoría?")) return;
    try { await actions.deleteCategory(id); setSelected(null); setMessage("Categoría eliminada."); }
    catch { setMessage("No se pudo eliminar la categoría."); }
  }
  return <div className="admin-workspace">
    <nav className="admin-tabs" aria-label="Gestión comercial">{tabs.map((item) =>
      <button key={item} type="button" aria-current={tab === item ? "page" : undefined}
        onClick={() => { setTab(item); setSelected(null); setMessage(""); }}>{item}</button>)}</nav>
    {message && <p role="status">{message}</p>}
    {tab === "Resumen" && <AdminDashboard orders={orders} products={products} catalogSummary={catalogSummary}
      onSelectProduct={(id) => { setTab("Productos"); setSelected(id); setMessage(""); }}
      onSelectOrder={(id) => { setTab("Pedidos"); setSelected(id); setMessage(""); }} />}
    {tab === "Productos" && <section>
      <h2>Productos</h2>
      <AdminProductList products={products} categories={categories} selected={selected} onSelect={setSelected} />
      <button className="solid-button" type="button" onClick={() => setSelected("new")}>Nuevo producto</button>
      {selected && <ProductEditor key={selected} initial={product || emptyProduct} categories={categories}
        onSave={(value) => actions.saveProduct(product?.id, value)} onUpload={(files) => actions.uploadImages(product?.id, files)} />}
    </section>}
    {tab === "Categorías" && <section>
      <h2>Categorías</h2>
      <div className="admin-list">{categories.map((item) => <button key={item.id} type="button" onClick={() => setSelected(item.id)}>{item.name}</button>)}</div>
      <button className="solid-button" type="button" onClick={() => setSelected("new")}>Nueva categoría</button>
      {selected && <CategoryEditor key={selected} id={category?.id} categories={categories}
        initial={category ? { ...category, description: category.description || "", image_url: category.image_url || "" } : emptyCategory}
        onSave={(value) => actions.saveCategory(category?.id, value)} />}
      {category && <button className="inline-link" type="button" onClick={() => void deleteCategory(category.id)}>Eliminar categoría</button>}
    </section>}
    {tab === "Pedidos" && <section>
      <h2>Pedidos</h2>
      <AdminOrderList orders={orders} selected={selected} onSelect={setSelected} />
      {order && <OrderEditor key={order.id + order.order_status + order.payment_status} order={order} onSave={(value) => actions.updateOrder(order.id, value)} />}
    </section>}
    {tab === "Clientes" && <section><h2>Clientes</h2><CustomerList customers={customers} /></section>}
    {tab === "Pagos" && <PaymentSettings initial={payments} onSave={actions.savePayments} />}
  </div>;
}
