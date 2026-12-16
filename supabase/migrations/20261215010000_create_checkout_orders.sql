-- Persist guest cash-on-delivery orders with server-calculated product prices.

begin;

create table public.orders (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  idempotency_key uuid not null unique,
  customer_name text not null check (pg_catalog.char_length(pg_catalog.btrim(customer_name)) between 2 and 120),
  phone text not null check (pg_catalog.char_length(pg_catalog.btrim(phone)) between 7 and 30),
  governorate text not null check (pg_catalog.char_length(pg_catalog.btrim(governorate)) between 1 and 100),
  city text not null check (pg_catalog.char_length(pg_catalog.btrim(city)) between 1 and 120),
  address text not null check (pg_catalog.char_length(pg_catalog.btrim(address)) between 5 and 500),
  delivery_notes text check (delivery_notes is null or pg_catalog.char_length(delivery_notes) <= 1000),
  payment_method text not null default 'cash_on_delivery'
    check (payment_method = 'cash_on_delivery'),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled')),
  subtotal_yer bigint not null check (subtotal_yer >= 0),
  shipping_fee_yer bigint check (shipping_fee_yer is null or shipping_fee_yer >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_created_at_idx on public.orders (created_at desc, id);
create index orders_status_created_at_idx on public.orders (status, created_at desc, id);
create index orders_phone_idx on public.orders (phone);
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function private.set_updated_at();

create table public.order_items (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_slug text not null,
  product_title text not null,
  product_author text,
  product_cover_path text,
  sort_order integer not null check (sort_order >= 0),
  quantity integer not null check (quantity > 0),
  unit_price_yer bigint not null check (unit_price_yer >= 0),
  created_at timestamptz not null default now()
);

create index order_items_order_sort_idx on public.order_items (order_id, sort_order, id);
create index order_items_product_id_idx on public.order_items (product_id) where product_id is not null;

comment on table public.orders is
  'Guest storefront orders. Shipping fee remains null until confirmed by the store.';
comment on table public.order_items is
  'Immutable product and price snapshots retained with each order.';

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
revoke all on table public.orders, public.order_items from public, anon, authenticated;
grant select on table public.orders, public.order_items to authenticated;

create policy "Admins can read orders"
  on public.orders for select
  to authenticated
  using ((select private.is_store_admin()));

create policy "Admins can read order items"
  on public.order_items for select
  to authenticated
  using (exists (
    select 1
    from public.orders as orders
    where orders.id = order_items.order_id
      and (select private.is_store_admin())
  ));

create function public.create_storefront_order(
  p_idempotency_key uuid,
  p_customer_name text,
  p_phone text,
  p_governorate text,
  p_city text,
  p_address text,
  p_delivery_notes text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_item jsonb;
  v_product record;
  v_product_id uuid;
  v_quantity integer;
  v_seen_product_ids uuid[] := array[]::uuid[];
  v_resolved_items jsonb := '[]'::jsonb;
  v_unit_price_yer bigint;
  v_subtotal_yer numeric := 0;
begin
  if p_idempotency_key is null then
    raise exception 'An order request identifier is required.' using errcode = '22023';
  end if;

  select orders.id
    into v_order_id
    from public.orders as orders
    where orders.idempotency_key = p_idempotency_key;
  if found then
    return v_order_id;
  end if;

  if pg_catalog.char_length(pg_catalog.btrim(coalesce(p_customer_name, ''))) not between 2 and 120
    or pg_catalog.char_length(pg_catalog.btrim(coalesce(p_phone, ''))) not between 7 and 30
    or pg_catalog.btrim(coalesce(p_phone, '')) !~ '^[+0-9][0-9 +()\-]{5,28}$'
    or pg_catalog.char_length(pg_catalog.btrim(coalesce(p_governorate, ''))) not between 1 and 100
    or pg_catalog.char_length(pg_catalog.btrim(coalesce(p_city, ''))) not between 1 and 120
    or pg_catalog.char_length(pg_catalog.btrim(coalesce(p_address, ''))) not between 5 and 500
    or pg_catalog.char_length(coalesce(p_delivery_notes, '')) > 1000
  then
    raise exception 'The delivery details are invalid.' using errcode = '22023';
  end if;

  if p_items is null
    or pg_catalog.jsonb_typeof(p_items) is distinct from 'array'
    or pg_catalog.jsonb_array_length(p_items) not between 1 and 100
  then
    raise exception 'The order must contain between 1 and 100 products.' using errcode = '22023';
  end if;

  for v_item in select value from pg_catalog.jsonb_array_elements(p_items)
  loop
    if pg_catalog.jsonb_typeof(v_item) is distinct from 'object'
      or coalesce(v_item->>'product_id', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
      or coalesce(v_item->>'quantity', '') !~ '^[1-9][0-9]*$'
      or coalesce(v_item->>'expected_price_yer', '') !~ '^(0|[1-9][0-9]*)$'
    then
      raise exception 'An order item is invalid.' using errcode = '22023';
    end if;

    v_product_id := (v_item->>'product_id')::uuid;
    if v_product_id = any(v_seen_product_ids) then
      raise exception 'Duplicate products are not allowed in an order.' using errcode = '22023';
    end if;
    v_seen_product_ids := pg_catalog.array_append(v_seen_product_ids, v_product_id);

    if (v_item->>'quantity')::numeric > 2147483647 then
      raise exception 'An order quantity is outside the supported range.' using errcode = '22023';
    end if;
    v_quantity := (v_item->>'quantity')::integer;

    select
      products.id,
      products.slug,
      products.title,
      products.author,
      products.cover_path,
      products.base_price_yer,
      products.discount_percent
    into v_product
    from public.products as products
    where products.id = v_product_id
      and products.is_published
      and products.is_available
    for share;

    if not found then
      raise exception 'A product is no longer available.' using errcode = 'P0002';
    end if;

    v_unit_price_yer := pg_catalog.round(
      v_product.base_price_yer::numeric * (100 - v_product.discount_percent) / 100
    )::bigint;
    if (v_item->>'expected_price_yer')::numeric > 9223372036854775807 then
      raise exception 'An expected product price is outside the supported range.' using errcode = '22023';
    end if;
    if (v_item->>'expected_price_yer')::bigint <> v_unit_price_yer then
      raise exception 'A product price changed before the order was submitted.' using errcode = 'PZ001';
    end if;
    v_subtotal_yer := v_subtotal_yer + v_unit_price_yer::numeric * v_quantity;
    if v_subtotal_yer > 9223372036854775807 then
      raise exception 'The order total is outside the supported range.' using errcode = '22003';
    end if;

    v_resolved_items := v_resolved_items || pg_catalog.jsonb_build_array(
      pg_catalog.jsonb_build_object(
        'product_id', v_product.id,
        'product_slug', v_product.slug,
        'product_title', v_product.title,
        'product_author', v_product.author,
        'product_cover_path', v_product.cover_path,
        'quantity', v_quantity,
        'unit_price_yer', v_unit_price_yer
      )
    );
  end loop;

  insert into public.orders (
    idempotency_key, customer_name, phone, governorate, city, address, delivery_notes, subtotal_yer
  ) values (
    p_idempotency_key, pg_catalog.btrim(p_customer_name), pg_catalog.btrim(p_phone), pg_catalog.btrim(p_governorate), pg_catalog.btrim(p_city),
    pg_catalog.btrim(p_address), nullif(pg_catalog.btrim(coalesce(p_delivery_notes, '')), ''), v_subtotal_yer::bigint
  ) returning id into v_order_id;

  insert into public.order_items (
    order_id, product_id, product_slug, product_title, product_author,
    product_cover_path, sort_order, quantity, unit_price_yer
  )
  select
    v_order_id,
    (items.value->>'product_id')::uuid,
    items.value->>'product_slug',
    items.value->>'product_title',
    items.value->>'product_author',
    items.value->>'product_cover_path',
    items.ordinality::integer - 1,
    (items.value->>'quantity')::integer,
    (items.value->>'unit_price_yer')::bigint
  from pg_catalog.jsonb_array_elements(v_resolved_items) with ordinality as items(value, ordinality);

  return v_order_id;
exception
  when unique_violation then
    select orders.id
      into v_order_id
      from public.orders as orders
      where orders.idempotency_key = p_idempotency_key;
    if found then
      return v_order_id;
    end if;
    raise;
end;
$$;

revoke all on function public.create_storefront_order(uuid, text, text, text, text, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.create_storefront_order(uuid, text, text, text, text, text, text, jsonb)
  to anon, authenticated;

comment on function public.create_storefront_order(uuid, text, text, text, text, text, text, jsonb) is
  'Creates a guest cash-on-delivery order using current published and available product prices.';

commit;
