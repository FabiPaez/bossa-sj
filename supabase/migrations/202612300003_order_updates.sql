-- Reglas comerciales para cambios de estado y restitución de inventario.
create function public.update_store_order(
  p_order_id uuid,
  p_order_status text,
  p_payment_status text,
  p_notes text,
  p_changed_by uuid
) returns void
language plpgsql
as $$
declare
  current_order public.orders%rowtype;
  item record;
  resulting integer;
begin
  select * into current_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'Pedido inexistente'; end if;

  if p_order_status is distinct from current_order.order_status and not (
    (current_order.order_status = 'PENDING' and p_order_status in ('CONFIRMED', 'CANCELLED')) or
    (current_order.order_status = 'CONFIRMED' and p_order_status in ('PREPARING', 'CANCELLED')) or
    (current_order.order_status = 'PREPARING' and p_order_status in ('READY_TO_SHIP', 'CANCELLED')) or
    (current_order.order_status = 'READY_TO_SHIP' and p_order_status in ('SHIPPED', 'CANCELLED')) or
    (current_order.order_status = 'SHIPPED' and p_order_status = 'DELIVERED')
  ) then raise exception 'Transición de pedido inválida'; end if;
  if p_order_status is null or p_payment_status is null or
     p_payment_status not in ('PENDING', 'PAID', 'REJECTED', 'NOT_APPLICABLE') then
    raise exception 'Estado inválido';
  end if;

  if p_order_status = 'CANCELLED' and current_order.order_status <> 'CANCELLED' then
    for item in
      select product_id, sum(quantity)::integer as quantity from public.order_items
      where order_id = p_order_id group by product_id order by product_id
    loop
      update public.products set stock_quantity = stock_quantity + item.quantity, updated_at = now()
      where id = item.product_id returning stock_quantity into resulting;
      insert into public.stock_movements (product_id, order_id, movement_type, quantity, previous_stock, resulting_stock, created_by)
      values (item.product_id, p_order_id, 'CANCELLATION', item.quantity, resulting - item.quantity, resulting, p_changed_by);
    end loop;
  end if;

  update public.orders set order_status = p_order_status, payment_status = p_payment_status, updated_at = now()
  where id = p_order_id;
  if p_order_status <> current_order.order_status or p_payment_status <> current_order.payment_status or coalesce(p_notes, '') <> '' then
    insert into public.order_status_history (order_id, previous_status, new_status, changed_by, notes)
    values (p_order_id, current_order.order_status, p_order_status, p_changed_by,
      concat_ws(' · ', case when p_payment_status <> current_order.payment_status
        then 'Pago: ' || current_order.payment_status || ' → ' || p_payment_status end, nullif(p_notes, '')));
  end if;
end;
$$;
