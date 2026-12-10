create or replace function public.set_product_categories(
  p_product_id uuid,
  p_category_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  requested_ids uuid[] := coalesce(p_category_ids, array[]::uuid[]);
  requested_count integer;
  found_count integer;
begin
  if not private.is_store_admin() then
    raise exception 'Only store administrators may update product categories.'
      using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.products as products
    where products.id = p_product_id
  ) then
    raise exception 'The requested product does not exist.'
      using errcode = '23503';
  end if;

  select count(distinct requested.category_id)::integer
  into requested_count
  from unnest(requested_ids) as requested(category_id);

  if requested_count <> cardinality(requested_ids) then
    raise exception 'Duplicate category ids are not allowed.'
      using errcode = '22023';
  end if;

  select count(*)::integer
  into found_count
  from public.categories as categories
  where categories.id = any(requested_ids);

  if found_count <> cardinality(requested_ids) then
    raise exception 'One or more categories do not exist.'
      using errcode = '23503';
  end if;

  delete from public.category_products as category_products
  where category_products.product_id = p_product_id
    and not (category_products.category_id = any(requested_ids));

  insert into public.category_products (category_id, product_id, sort_order)
  select requested.category_id, p_product_id, 0
  from unnest(requested_ids) as requested(category_id)
  on conflict (category_id, product_id)
  do nothing;
end;
$$;

revoke all on function public.set_product_categories(uuid, uuid[]) from public, anon;
grant execute on function public.set_product_categories(uuid, uuid[]) to authenticated;
