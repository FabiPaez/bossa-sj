-- Reglas de integridad comercial del catálogo.
create function public.check_category_hierarchy() returns trigger
language plpgsql as $$
begin
  perform pg_advisory_xact_lock(78231001);
  if new.parent_id is not null and exists (
    with recursive ancestors as (
      select id, parent_id from public.categories where id = new.parent_id
      union
      select c.id, c.parent_id from public.categories c join ancestors a on c.id = a.parent_id
    )
    select 1 from ancestors where id = new.id
  ) then
    raise exception 'La categoría no puede ser su propia antecesora';
  end if;
  return new;
end;
$$;
create trigger category_hierarchy before insert or update of parent_id on public.categories
for each row execute function public.check_category_hierarchy();

create function public.lock_image_products() returns trigger
language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    perform id from public.products where id = new.product_id for update;
  elsif tg_op = 'DELETE' then
    perform id from public.products where id = old.product_id for update;
  else
    perform id from public.products where id in (old.product_id, new.product_id) order by id for update;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;
create trigger image_product_lock before insert or update or delete on public.product_images
for each row execute function public.lock_image_products();

create function public.check_product_gallery(p_id uuid) returns void
language plpgsql as $$
declare
  image_count integer;
  product_status text;
begin
  select status into product_status from public.products where id = p_id;
  if not found then return; end if;
  select count(*) into image_count from public.product_images where product_id = p_id;
  if image_count > 8 or (product_status = 'PUBLISHED' and image_count = 0) then
    raise exception 'La galería debe tener hasta 8 imágenes y al menos una si está publicada';
  end if;
end;
$$;

create function public.check_gallery_event() returns trigger
language plpgsql as $$
begin
  if tg_table_name = 'products' then
    perform public.check_product_gallery(new.id);
  else
    if tg_op <> 'INSERT' then perform public.check_product_gallery(old.product_id); end if;
    if tg_op <> 'DELETE' then perform public.check_product_gallery(new.product_id); end if;
  end if;
  return null;
end;
$$;
create constraint trigger product_gallery_check after insert or update on public.products
deferrable initially deferred for each row execute function public.check_gallery_event();
create constraint trigger image_gallery_check after insert or update or delete on public.product_images
deferrable initially deferred for each row execute function public.check_gallery_event();
