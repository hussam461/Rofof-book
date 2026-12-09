create or replace function public.is_store_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select private.is_store_admin();
$$;

revoke all on function public.is_store_admin() from public, anon;
grant execute on function public.is_store_admin() to authenticated;

comment on function public.is_store_admin() is
  'Returns whether the current authenticated user is listed as a store administrator.';
