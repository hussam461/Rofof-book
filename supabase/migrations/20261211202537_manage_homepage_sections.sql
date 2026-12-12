-- Persist the order of database-backed homepage content blocks without changing
-- category ordering elsewhere in the catalog.
create table public.homepage_sections (
  id uuid primary key default gen_random_uuid(),
  section_type text not null check (section_type in ('category', 'editorial_collection')),
  category_id uuid references public.categories (id) on delete cascade,
  editorial_collection_id uuid references public.editorial_collections (id) on delete cascade,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  constraint homepage_sections_target_matches_type check (
    (section_type = 'category' and category_id is not null and editorial_collection_id is null)
    or
    (section_type = 'editorial_collection' and category_id is null and editorial_collection_id is not null)
  )
);

create unique index homepage_sections_category_id_idx
  on public.homepage_sections (category_id)
  where category_id is not null;

create unique index homepage_sections_editorial_collection_id_idx
  on public.homepage_sections (editorial_collection_id)
  where editorial_collection_id is not null;

create index homepage_sections_order_idx
  on public.homepage_sections (sort_order, id);

comment on table public.homepage_sections is
  'Ordered database-backed content blocks shown below the fixed homepage hero.';

comment on column public.homepage_sections.sort_order is
  'Global homepage order. Category and collection ordering in their own catalog pages remains independent.';

-- Preserve the currently rendered database homepage: image collections first,
-- then category groups, then category product shelves.
with initial_sections as (
  select
    'editorial_collection'::text as section_type,
    null::uuid as category_id,
    collections.id as editorial_collection_id,
    collections.sort_order as source_sort_order,
    collections.name as source_name,
    collections.id as source_id,
    0 as display_group
  from public.editorial_collections as collections
  where collections.is_published
    and collections.image_path is not null

  union all

  select
    'category'::text as section_type,
    categories.id as category_id,
    null::uuid as editorial_collection_id,
    categories.sort_order as source_sort_order,
    categories.name as source_name,
    categories.id as source_id,
    case
      when exists (
        select 1
        from public.categories as children
        where children.parent_category_id = categories.id
          and children.is_published
      ) then 1
      else 2
    end as display_group
  from public.categories as categories
  where categories.parent_category_id is null
    and categories.is_published
    and (
      exists (
        select 1
        from public.categories as children
        where children.parent_category_id = categories.id
          and children.is_published
      )
      or exists (
        select 1
        from public.category_products as assignments
        join public.products as products on products.id = assignments.product_id
        where assignments.category_id = categories.id
          and products.is_published
      )
    )
), ordered_sections as (
  select
    section_type,
    category_id,
    editorial_collection_id,
    (row_number() over (
      order by display_group, source_sort_order, source_name, source_id
    ) - 1)::integer as sort_order
  from initial_sections
)
insert into public.homepage_sections (
  section_type,
  category_id,
  editorial_collection_id,
  sort_order
)
select section_type, category_id, editorial_collection_id, sort_order
from ordered_sections;

alter table public.homepage_sections enable row level security;
revoke all on table public.homepage_sections from public, anon, authenticated;
grant select on table public.homepage_sections to anon, authenticated;
grant insert, update, delete on table public.homepage_sections to authenticated;

create policy "Anonymous visitors can read published homepage sections"
  on public.homepage_sections for select
  to anon
  using (
    (section_type = 'category' and exists (
      select 1 from public.categories as categories
      where categories.id = homepage_sections.category_id and categories.is_published
    ))
    or
    (section_type = 'editorial_collection' and exists (
      select 1 from public.editorial_collections as collections
      where collections.id = homepage_sections.editorial_collection_id
        and collections.is_published
        and collections.image_path is not null
    ))
  );

create policy "Authenticated visitors can read published homepage sections"
  on public.homepage_sections for select
  to authenticated
  using (
    (section_type = 'category' and exists (
      select 1 from public.categories as categories
      where categories.id = homepage_sections.category_id and categories.is_published
    ))
    or
    (section_type = 'editorial_collection' and exists (
      select 1 from public.editorial_collections as collections
      where collections.id = homepage_sections.editorial_collection_id
        and collections.is_published
        and collections.image_path is not null
    ))
  );

create policy "Admins can read all homepage sections"
  on public.homepage_sections for select
  to authenticated
  using ((select private.is_store_admin()));

create policy "Admins can insert homepage sections"
  on public.homepage_sections for insert
  to authenticated
  with check ((select private.is_store_admin()));

create policy "Admins can update homepage sections"
  on public.homepage_sections for update
  to authenticated
  using ((select private.is_store_admin()))
  with check ((select private.is_store_admin()));

create policy "Admins can delete homepage sections"
  on public.homepage_sections for delete
  to authenticated
  using ((select private.is_store_admin()));

create function public.set_homepage_section_order(p_section_ids uuid[])
returns void
language plpgsql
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

  if p_section_ids is null or cardinality(p_section_ids) > 500 then
    raise exception 'The homepage section order is invalid.'
      using errcode = '22023';
  end if;

  supplied_count := cardinality(p_section_ids);

  if exists (
    select section_id
    from unnest(p_section_ids) as ids(section_id)
    group by section_id
    having count(*) > 1
  ) then
    raise exception 'A homepage section cannot appear more than once in the order.'
      using errcode = '22023';
  end if;

  select count(*)::integer into expected_count
  from public.homepage_sections;

  if supplied_count <> expected_count then
    raise exception 'The homepage section list changed; reload it before reordering.'
      using errcode = '40001';
  end if;

  update public.homepage_sections as sections
  set sort_order = ordered.ordinality::integer - 1
  from unnest(p_section_ids) with ordinality as ordered(section_id, ordinality)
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
  'Atomically sets the full homepage section order for a verified store administrator.';