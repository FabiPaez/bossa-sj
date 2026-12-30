-- Categorías iniciales solicitadas para el catálogo.
insert into public.categories (name, slug, sort_order)
values
  ('Carteras', 'carteras', 1),
  ('Relojes', 'relojes', 2),
  ('Gafas de sol', 'gafas-de-sol', 3),
  ('Armazones', 'armazones', 4)
on conflict (slug) do nothing;
