import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";

const db = new PGlite();
beforeAll(async () => {
  // The local fixture supplies only the referenced user IDs for the commerce schema.
  await db.exec("create schema auth; create table auth.users (id uuid primary key);");
  const directory = join(process.cwd(), "supabase", "migrations");
  for (const file of (await readdir(directory)).filter((name) => name.endsWith(".sql")).sort()) {
    await db.exec(await readFile(join(directory, file), "utf8"));
  }
}, 60000);
afterAll(async () => { await db.close(); });

async function product(stock: number) {
  const category = randomUUID();
  const id = randomUUID();
  await db.query("insert into public.categories(id, name, slug) values ($1, 'Prueba', $2)", [category, category]);
  await db.query("insert into public.products(id, sku, name, slug, price, category_id, stock_quantity) values ($1,$2,'Producto de prueba',$2,125.50,$3,$4)", [id, id, category, stock]);
  await db.query("insert into public.product_images(product_id,storage_key,public_url,is_primary) values ($1,$2,'/test.webp',true)", [id, id]);
  await db.query("update public.products set status='PUBLISHED' where id=$1", [id]);
  return { id, category };
}

async function order(id: string, quantity: number, requestId = randomUUID()) {
  return db.query<{ order_number: number; total: string }>(
    "select * from public.create_store_order($1,$2::jsonb,'Cliente de prueba','test@example.com','123','{}'::jsonb,'BANK_TRANSFER')",
    [requestId, JSON.stringify([{ productId: id, quantity }])],
  );
}

async function stock(id: string) {
  return (await db.query<{ stock_quantity: number }>("select stock_quantity from public.products where id=$1", [id])).rows[0].stock_quantity;
}

describe("transacciones comerciales locales", () => {
  it("carga productos de prueba con imagen provisional sin duplicarlos", async () => {
    const seed = await readFile(join(process.cwd(), "supabase", "seed.sql"), "utf8");
    const demo = await readFile(join(process.cwd(), "supabase", "demo_products.sql"), "utf8");
    await db.exec(seed);
    await db.exec(demo);
    await db.exec(demo);
    const result = await db.query<{ count: number }>(
      "select count(*)::int as count from public.products p join public.product_images i on i.product_id=p.id where p.sku like 'DEMO-%' and p.status='PUBLISHED'",
    );
    expect(result.rows[0].count).toBe(4);
  });

  it("calcula importes, descuenta stock y conserva el pedido al reintentar", async () => {
    const { id } = await product(3);
    const request = randomUUID();
    const first = (await order(id, 2, request)).rows[0];
    const retry = (await order(id, 2, request)).rows[0];
    expect(Number(first.total)).toBe(251);
    expect(retry.order_number).toBe(first.order_number);
    expect(await stock(id)).toBe(1);
  });
  it("revierte un pedido sin stock suficiente", async () => {
    const { id } = await product(1);
    await expect(order(id, 2)).rejects.toThrow("Stock no disponible");
    expect(await stock(id)).toBe(1);
  });
  it("restituye el stock una sola vez al cancelar", async () => {
    const { id } = await product(2);
    const receipt = (await order(id, 2)).rows[0];
    const orderId = (await db.query<{ id: string }>("select id from public.orders where order_number=$1", [receipt.order_number])).rows[0].id;
    const cancel = () => db.query("select public.update_store_order($1,'CANCELLED','PENDING','Prueba',null)", [orderId]);
    await cancel();
    await cancel();
    expect(await stock(id)).toBe(2);
  });
  it("impide publicar sin fotografías", async () => {
    const { category } = await product(0);
    const id = randomUUID();
    await db.query("insert into public.products(id,sku,name,slug,price,category_id,stock_quantity) values ($1,$2,'Borrador',$2,1,$3,0)", [id, id, category]);
    await expect(db.query("update public.products set status='PUBLISHED' where id=$1", [id])).rejects.toThrow("galería");
  });
  it("limita la galería a ocho fotografías", async () => {
    const { id } = await product(1);
    const addImage = () => db.query(
      "insert into public.product_images(product_id,storage_key,public_url) values ($1,$2,'/test.webp')", [id, randomUUID()],
    );
    for (let index = 0; index < 7; index++) await addImage();
    await expect(addImage()).rejects.toThrow("galería");
  });
  it("rechaza ciclos entre categorías", async () => {
    const { category } = await product(1);
    const child = randomUUID();
    await db.query("insert into public.categories(id,name,slug,parent_id) values ($1,'Subcategoría',$2,$3)", [child, child, category]);
    await expect(db.query("update public.categories set parent_id=$1 where id=$2", [child, category]))
      .rejects.toThrow("antecesora");
  });
});
