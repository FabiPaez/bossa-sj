-- Creación comercial de pedidos en una única transacción.
create function public.create_store_order(
  p_request_id uuid,
  p_items jsonb,
  p_name text,
  p_email text,
  p_phone text,
  p_address jsonb,
  p_payment_method text
) returns table (order_number bigint, total numeric)
language plpgsql
as $$
declare
  item record;
  product public.products%rowtype;
  existing public.orders%rowtype;
  new_id uuid;
  amount numeric(14,2) := 0;
begin
  if p_request_id is null or jsonb_typeof(p_items) is distinct from 'array'
     or jsonb_array_length(p_items) not between 1 and 100 then
    raise exception 'Pedido inválido';
  end if;
  if exists (
    select 1 from jsonb_to_recordset(p_items) as x("productId" uuid, quantity integer)
    where x."productId" is null or x.quantity is null or x.quantity not between 1 and 999
  ) or (select count(distinct x."productId") from jsonb_to_recordset(p_items) as x("productId" uuid)) <> jsonb_array_length(p_items) then
    raise exception 'Productos inválidos';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_request_id::text, 0));
  select * into existing from public.orders where idempotency_key = p_request_id;
  if found then
    return query select existing.order_number, existing.total;
    return;
  end if;

  for item in select * from jsonb_to_recordset(p_items) as x("productId" uuid, quantity integer) order by x."productId"
  loop
    select * into product from public.products where id = item."productId" for update;
    if not found or product.status <> 'PUBLISHED' or product.stock_quantity < item.quantity then
      raise exception 'Stock no disponible';
    end if;
    amount := amount + product.price * item.quantity;
  end loop;

  insert into public.orders (
    idempotency_key, guest_name, guest_email, guest_phone, shipping_address_snapshot,
    payment_method, subtotal, total
  ) values (
    p_request_id, p_name, p_email, p_phone, p_address, p_payment_method, amount, amount
  ) returning id into new_id;

  for item in select * from jsonb_to_recordset(p_items) as x("productId" uuid, quantity integer) order by x."productId"
  loop
    select * into product from public.products where id = item."productId";
    insert into public.order_items (order_id, product_id, product_name_snapshot, sku_snapshot, unit_price, quantity, subtotal)
    values (new_id, product.id, product.name, product.sku, product.price, item.quantity, product.price * item.quantity);
    update public.products set stock_quantity = stock_quantity - item.quantity, updated_at = now() where id = product.id;
    insert into public.stock_movements (product_id, order_id, movement_type, quantity, previous_stock, resulting_stock)
    values (product.id, new_id, 'SALE', -item.quantity, product.stock_quantity, product.stock_quantity - item.quantity);
  end loop;
  insert into public.order_status_history (order_id, new_status) values (new_id, 'PENDING');
  return query select o.order_number, o.total from public.orders o where o.id = new_id;
end;
$$;
