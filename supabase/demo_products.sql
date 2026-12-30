-- Datos ficticios para una prueba de catálogo. No contiene fotografías.
-- Requiere las categorías de seed.sql. La ilustración SVG está incorporada.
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
select id, 'demo-placeholder/' || sku,
  'data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%20800%201000%22%3E%3Crect%20width=%22800%22%20height=%221000%22%20fill=%22%23f7f7f5%22/%3E%3Ctext%20x=%22400%22%20y=%22500%22%20text-anchor=%22middle%22%20font-size=%2280%22%3EBOSSA%3C/text%3E%3C/svg%3E',
  'Imagen provisional BOSSA', 0, true
from inserted;
