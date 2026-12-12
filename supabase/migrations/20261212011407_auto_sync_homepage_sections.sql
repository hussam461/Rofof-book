-- Automatically synchronize homepage sections and allow administrators to reorder only.

begin;

-- Keep the backfill consistent while replacing manual writes with trigger writes.
lock table public.homepage_sections, public.categories, public.editorial_collections
  in share row exclusive mode;

-- Add every root category and image-backed editorial collection without changing
-- their independent catalog ordering. Preserve existing positions and append new rows.

delete from public.homepage_sections as sections
where sections.category_id is not null
  and not exists (
    select 1
    from public.categories as categories
    where categories.id = sections.category_id
      and categories.parent_category_id is null
  );

delete from public.homepage_sections as sections
where sections.editorial_collection_id is not null
  and not exists (
    select 1
    from public.editorial_collections as collections
    where collections.id = sections.editorial_collection_id
      and collections.image_path is not null
  );

with missing_sections as (
  select
    'category'::text as section_type,
    categories.id as category_id,
    null::uuid as editorial_collection_id,
    categories.sort_order as source_sort_order,
    categories.name as source_name,
    categories.id as source_id
  from public.categories as categories
  where categories.parent_category_id is null
    and not exists (
      select 1
      from public.homepage_sections as sections
      where sections.category_id = categories.id
    )

  union all

  select
    'editorial_collection'::text as section_type,
    null::uuid as category_id,
    collections.id as editorial_collection_id,
    collections.sort_order as source_sort_order,
    collections.name as source_name,
    collections.id as source_id
  from public.editorial_collections as collections
  where collections.image_path is not null
    and not exists (
      select 1
      from public.homepage_sections as sections
      where sections.editorial_collection_id = collections.id
    )
), ordered_missing_sections as (
  select
    section_type,
    category_id,
    editorial_collection_id,
    (row_number() over (
      order by source_sort_order, source_name, source_id
    ) - 1)::integer as append_offset
  from missing_sections
), current_order as (
  select coalesce(max(sort_order), -1) + 1 as next_sort_order
  from public.homepage_sections
)
insert into public.homepage_sections (
  section_type,
  category_id,
  editorial_collection_id,
  sort_order
)
select
  missing.section_type,
  missing.category_id,
  missing.editorial_collection_id,
  current_order.next_sort_order + missing.append_offset
from ordered_missing_sections as missing
cross join current_order;

create or replace function public.sync_homepage_category_section()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  next_sort_order integer;
begin
  if tg_op = 'UPDATE' and old.parent_category_id is not distinct from new.parent_category_id then
    return new;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(2147483000, 1102);

  if new.parent_category_id is null then
    select coalesce(max(sort_order), -1) + 1
      into next_sort_order
      from public.homepage_sections;

    insert into public.homepage_sections (section_type, category_id, sort_order)
    values ('category', new.id, next_sort_order)
    on conflict (category_id) where category_id is not null do nothing;
  else
    delete from public.homepage_sections
    where category_id = new.id;
  end if;

  return new;
end;
$$;

drop trigger if exists sync_homepage_category_section on public.categories;
create trigger sync_homepage_category_section
  after insert or update on public.categories
  for each row execute function public.sync_homepage_category_section();

create or replace function public.sync_homepage_editorial_collection_section()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  next_sort_order integer;
begin
  if tg_op = 'UPDATE' and old.image_path is not distinct from new.image_path then
    return new;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(2147483000, 1102);

  if new.image_path is null then
    delete from public.homepage_sections
    where editorial_collection_id = new.id;
  else
    select coalesce(max(sort_order), -1) + 1
      into next_sort_order
      from public.homepage_sections;

    insert into public.homepage_sections (section_type, editorial_collection_id, sort_order)
    values ('editorial_collection', new.id, next_sort_order)
    on conflict (editorial_collection_id) where editorial_collection_id is not null do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists sync_homepage_editorial_collection_section on public.editorial_collections;
create trigger sync_homepage_editorial_collection_section
  after insert or update on public.editorial_collections
  for each row execute function public.sync_homepage_editorial_collection_section();

revoke all on function public.sync_homepage_category_section() from public, anon, authenticated;
revoke all on function public.sync_homepage_editorial_collection_section() from public, anon, authenticated;

drop policy if exists "Admins can insert homepage sections" on public.homepage_sections;
drop policy if exists "Admins can update homepage sections" on public.homepage_sections;
drop policy if exists "Admins can delete homepage sections" on public.homepage_sections;
revoke insert, update, delete on table public.homepage_sections from public, anon, authenticated;

drop function if exists public.move_homepage_section(uuid, text);

create or replace function public.set_homepage_section_order(p_section_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  expected_count integer;
  supplied_count integer;
  updated_count integer;
begin
  if not private.is_store_admin() then
    raise exception 'Only store administrators can reorder homepage sections.'
      using errcode = '42501';
  end if;

  if p_section_ids is null or pg_catalog.cardinality(p_section_ids) > 500 then
    raise exception 'The homepage section order is invalid.'
      using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(2147483000, 1102);
  supplied_count := pg_catalog.cardinality(p_section_ids);

  if exists (
    select ids.section_id
    from pg_catalog.unnest(p_section_ids) as ids(section_id)
    group by ids.section_id
    having pg_catalog.count(*) > 1
  ) then
    raise exception 'A homepage section cannot appear more than once in the order.'
      using errcode = '22023';
  end if;

  select pg_catalog.count(*)::integer
    into expected_count
    from public.homepage_sections;

  if supplied_count <> expected_count then
    raise exception 'The homepage section list changed; reload it before reordering.'
      using errcode = '40001';
  end if;

  update public.homepage_sections as sections
    set sort_order = ordered.ordinality::integer - 1
    from pg_catalog.unnest(p_section_ids) with ordinality as ordered(section_id, ordinality)
    where sections.id = ordered.section_id;

  get diagnostics updated_count = row_count;
  if updated_count <> supplied_count then
    raise exception 'The homepage section list changed; reload it before reordering.'
      using errcode = '40001';
  end if;
end;
$$;

revoke all on function public.set_homepage_section_order(uuid[]) from public, anon;
grant execute on function public.set_homepage_section_order(uuid[]) to authenticated;

comment on function public.set_homepage_section_order(uuid[]) is
  'Atomically saves the complete homepage section order for an authorized store administrator.';

commit;
