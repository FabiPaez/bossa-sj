-- Datos ficticios para una prueba de catálogo. No contiene fotografías.
-- Requiere las categorías de seed.sql y el recurso público indicado abajo.
-- Los SKU existentes se conservan sin cambios al repetir la consulta.
with demo(sku, name, slug, category_slug, price, stock, description) as (
  values
    ('DEMO-CAR-001', 'Cartera de prueba', 'cartera-de-prueba', 'carteras', 125000::numeric, 5, 'Producto ficticio para probar el catálogo.'),
    ('DEMO-REL-001', 'Reloj de prueba', 'reloj-de-prueba', 'relojes', 89000::numeric, 4, 'Producto ficticio para probar el catálogo.'),
    ('DEMO-GAF-001', 'Gafas de sol de prueba', 'gafas-de-sol-de-prueba', 'gafas-de-sol', 64000::numeric, 3, 'Producto ficticio para probar el catálogo.'),
    ('DEMO-ARM-001', 'Armazón de prueba', 'armazon-de-prueba', 'armazones', 48000::numeric, 2, 'Producto ficticio para probar el catálogo.')
),
inserted as (
  insert into public.products (sku, name, slug, description, price, category_id, stock_quantity, is_featured, status)
  select d.sku, d.name, d.slug, d.description, d.price, c.id, d.stock, true, 'PUBLISHED'
  from demo d join public.categories c on c.slug = d.category_slug
  on conflict do nothing
  returning id, sku
)
insert into public.product_images (product_id, storage_key, public_url, alt_text, sort_order, is_primary)
select id, 'demo-placeholder/' || sku, 'https://bossa-sj.fitobiopaez.workers.dev/images/product-placeholder.svg',
  'Imagen provisional BOSSA', 0, true
from inserted;
