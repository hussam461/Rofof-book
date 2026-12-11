create or replace function public.set_editorial_collection_products(
  p_collection_id uuid,
  p_product_ids uuid[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  requested_ids uuid[] := coalesce(p_product_ids, array[]::uuid[]);
  requested_count integer;
  found_count integer;
begin
  if not private.is_store_admin() then
    raise exception 'Only store administrators may update editorial collections.'
      using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.editorial_collections as collections
    where collections.id = p_collection_id
  ) then
    raise exception 'The requested editorial collection does not exist.'
      using errcode = '23503';
  end if;

  select count(distinct requested.product_id)::integer
  into requested_count
  from unnest(requested_ids) as requested(product_id);

  if requested_count <> cardinality(requested_ids) then
    raise exception 'Duplicate product ids are not allowed.'
      using errcode = '22023';
  end if;

  select count(*)::integer
  into found_count
  from public.products as products
  where products.id = any(requested_ids);

  if found_count <> cardinality(requested_ids) then
    raise exception 'One or more products do not exist.'
      using errcode = '23503';
  end if;

  delete from public.editorial_collection_products as links
  where links.editorial_collection_id = p_collection_id
    and not (links.product_id = any(requested_ids));

  insert into public.editorial_collection_products (
    editorial_collection_id,
    product_id,
    sort_order
  )
  select p_collection_id, requested.product_id, requested.position::integer - 1
  from unnest(requested_ids) with ordinality as requested(product_id, position)
  on conflict (editorial_collection_id, product_id)
  do update set sort_order = excluded.sort_order;
end;
$$;

revoke all on function public.set_editorial_collection_products(uuid, uuid[]) from public, anon;
grant execute on function public.set_editorial_collection_products(uuid, uuid[]) to authenticated;
