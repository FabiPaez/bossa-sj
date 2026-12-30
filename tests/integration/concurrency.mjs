import EmbeddedPostgres from "embedded-postgres";
import { mkdtemp, readdir, readFile, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { createServer } from "node:net";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";

async function availablePort() {
  const server = createServer();
  await new Promise((resolve, reject) => server.once("error", reject).listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

const directory = await mkdtemp(join(tmpdir(), "bossa-pg-test-"));
const pg = new EmbeddedPostgres({
  databaseDir: directory,
  port: await availablePort(),
  persistent: true,
  initdbFlags: ["--encoding=UTF8"],
  autoRehydrateSymlinks: true,
  onLog: (message) => { if (process.env.BOSSA_TEST_VERBOSE) console.log(message); },
  onError: (message) => console.error(message),
});
const clients = [];
try {
  await pg.initialise();
  await pg.start();
  for (let index = 0; index < 3; index++) {
    const client = pg.getPgClient();
    clients.push(client);
    await client.connect();
  }
  const [setup, buyerA, buyerB] = clients;
  await setup.query("create schema auth; create table auth.users (id uuid primary key);");
  const migrations = join(process.cwd(), "supabase", "migrations");
  for (const file of (await readdir(migrations)).filter((name) => name.endsWith(".sql")).sort()) {
    await setup.query(await readFile(join(migrations, file), "utf8"));
  }
  const category = randomUUID();
  const product = randomUUID();
  await setup.query("insert into categories(id,name,slug) values ($1,'Prueba',$2)", [category, category]);
  await setup.query("insert into products(id,sku,name,slug,price,category_id,stock_quantity) values ($1,$2,'Prueba',$2,100,$3,1)", [product, product, category]);
  await setup.query("insert into product_images(product_id,storage_key,public_url) values ($1,$2,'/test.webp')", [product, product]);
  await setup.query("update products set status='PUBLISHED' where id=$1", [product]);
  const buy = (client) => client.query(
    "select * from create_store_order($1,$2::jsonb,'Cliente de prueba','test@example.com','123','{}'::jsonb,'BANK_TRANSFER')",
    [randomUUID(), JSON.stringify([{ productId: product, quantity: 1 }])],
  );
  const results = await Promise.allSettled([buy(buyerA), buy(buyerB)]);
  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  const rejected = results.find((result) => result.status === "rejected");
  assert.match(rejected.reason.message, /Stock no disponible/);
  assert.equal((await setup.query("select stock_quantity from products where id=$1", [product])).rows[0].stock_quantity, 0);
  assert.equal(Number((await setup.query("select count(*) from orders")).rows[0].count), 1);
  console.log("Concurrencia aprobada: una compra confirmada, una sin stock y stock final cero.");
} finally {
  await Promise.allSettled(clients.map((client) => client.end()));
  await pg.stop();
  const target = await realpath(directory);
  const temp = await realpath(tmpdir());
  if (dirname(target) !== temp || !basename(target).startsWith("bossa-pg-test-")) {
    throw new Error("El directorio temporal no coincide con el creado para esta prueba.");
  }
  await rm(target, { recursive: true, force: true });
}
