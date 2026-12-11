-- Keep existing data intact: require cleanup instead of silently flattening categories.
do $$
begin
  if exists (
    select 1
    from public.categories as child
    join public.categories as parent on parent.id = child.parent_category_id
    where parent.parent_category_id is not null
  ) then
    raise exception 'Category hierarchy exceeds the supported two levels; reparent existing categories before applying this migration.'
      using errcode = '23514';
  end if;
end;
$$;

-- The existing trigger serializes hierarchy writes and prevents cycles. Extend it
-- to ensure every non-root category is attached directly to a root category.
create or replace function private.prevent_category_cycles()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  parent_parent_category_id uuid;
begin
  -- Serialize hierarchy changes so concurrent updates cannot create invalid depth.
  perform pg_advisory_xact_lock(74621804, 1);

  if new.parent_category_id is null then
    return new;
  end if;

  select categories.parent_category_id
    into parent_parent_category_id
  from public.categories as categories
  where categories.id = new.parent_category_id;

  if parent_parent_category_id is not null then
    raise exception 'Categories may only be assigned beneath root categories.'
      using errcode = '23514';
  end if;

  if exists (
    select 1
    from public.categories as children
    where children.parent_category_id = new.id
  ) then
    raise exception 'A category with children cannot be moved beneath another category.'
      using errcode = '23514';
  end if;

  if exists (
    with recursive ancestors (id, parent_category_id) as (
      select categories.id, categories.parent_category_id
      from public.categories as categories
      where categories.id = new.parent_category_id

      union

      select parents.id, parents.parent_category_id
      from public.categories as parents
      join ancestors on parents.id = ancestors.parent_category_id
    )
    select 1
    from ancestors
    where ancestors.id = new.id
  ) then
    raise exception 'A category cannot be moved beneath one of its descendants.'
      using errcode = '23514';
  end if;

  return new;
end;
$$;

revoke all on function private.prevent_category_cycles() from public, anon, authenticated;

comment on function private.prevent_category_cycles() is
  'Prevents category cycles and enforces a maximum hierarchy depth of two levels.';
