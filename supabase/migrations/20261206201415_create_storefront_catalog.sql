-- ROFOF BOOK catalog schema.
-- Books and series are independent, single-cover sellable products.
-- No series-to-books relationship is created.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create table private.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table private.admin_users enable row level security;
revoke all on table private.admin_users from public, anon, authenticated;

create function private.is_store_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.admin_users as admins
    where admins.user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_store_admin() from public, anon;
grant execute on function private.is_store_admin() to authenticated;

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function private.set_updated_at() from public, anon, authenticated;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(btrim(slug)) > 0),
  product_type text not null check (product_type in ('book', 'series')),
  title text not null check (length(btrim(title)) > 0),
  description text,
  author text,
  publication_year integer check (publication_year between 1 and 9999),
  page_count integer check (page_count > 0),
  base_price_yer bigint not null check (base_price_yer >= 0),
  discount_percent numeric(5, 2) not null default 0
    check (discount_percent between 0 and 100),
  is_available boolean not null default true,
  promo_badge_label text check (
    promo_badge_label is null or length(btrim(promo_badge_label)) > 0
  ),
  cover_path text check (cover_path is null or length(btrim(cover_path)) > 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint published_products_require_cover
    check (not is_published or cover_path is not null)
);

-- Transliterate text into stable, lowercase ASCII URL slugs.
create function private.slugify_text(p_value text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  normalized_value text := pg_catalog.lower(coalesce(p_value, ''));
  slug_value text := '';
  char_position integer;
  current_character text;
  value_length integer;
begin
  value_length := pg_catalog.char_length(normalized_value);

  if value_length > 0 then
    for char_position in 1..value_length loop
      current_character := pg_catalog.substr(normalized_value, char_position, 1);

      slug_value := slug_value || case
        when current_character in (
          'ً', 'ٌ', 'ٍ', 'َ', 'ُ', 'ِ', 'ّ', 'ْ', 'ٓ', 'ٔ', 'ٕ', 'ٰ', 'ـ'
        ) then ''
        when current_character in ('ا', 'أ', 'إ', 'آ', 'ٱ') then 'a'
        when current_character = 'ء' then ''
        when current_character = 'ؤ' then 'w'
        when current_character = 'ئ' then 'y'
        when current_character = 'ب' then 'b'
        when current_character = 'ت' then 't'
        when current_character = 'ث' then 'th'
        when current_character = 'ج' then 'j'
        when current_character = 'ح' then 'h'
        when current_character = 'خ' then 'kh'
        when current_character = 'د' then 'd'
        when current_character = 'ذ' then 'dh'
        when current_character = 'ر' then 'r'
        when current_character = 'ز' then 'z'
        when current_character = 'س' then 's'
        when current_character = 'ش' then 'sh'
        when current_character = 'ص' then 's'
        when current_character = 'ض' then 'd'
        when current_character = 'ط' then 't'
        when current_character = 'ظ' then 'z'
        when current_character = 'ع' then 'a'
        when current_character = 'غ' then 'gh'
        when current_character = 'ف' then 'f'
        when current_character = 'ق' then 'q'
        when current_character in ('ك', 'ک') then 'k'
        when current_character = 'ل' then 'l'
        when current_character = 'م' then 'm'
        when current_character = 'ن' then 'n'
        when current_character in ('ه', 'ة') then 'h'
        when current_character = 'و' then 'w'
        when current_character in ('ي', 'ى', 'ی') then 'y'
        when current_character = 'پ' then 'p'
        when current_character = 'چ' then 'ch'
        when current_character = 'ژ' then 'zh'
        when current_character = 'گ' then 'g'
        when current_character = '٠' then '0'
        when current_character = '١' then '1'
        when current_character = '٢' then '2'
        when current_character = '٣' then '3'
        when current_character = '٤' then '4'
        when current_character = '٥' then '5'
        when current_character = '٦' then '6'
        when current_character = '٧' then '7'
        when current_character = '٨' then '8'
        when current_character = '٩' then '9'
        when current_character = '۰' then '0'
        when current_character = '۱' then '1'
        when current_character = '۲' then '2'
        when current_character = '۳' then '3'
        when current_character = '۴' then '4'
        when current_character = '۵' then '5'
        when current_character = '۶' then '6'
        when current_character = '۷' then '7'
        when current_character = '۸' then '8'
        when current_character = '۹' then '9'
        when current_character ~ '^[a-z0-9]$' then current_character
        else '-'
      end;
    end loop;
  end if;

  slug_value := pg_catalog.regexp_replace(slug_value, '-+', '-', 'g');
  slug_value := pg_catalog.btrim(slug_value, '-');

  return nullif(slug_value, '');
end;
$$;

revoke all on function private.slugify_text(text) from public, anon;
grant execute on function private.slugify_text(text) to authenticated;

-- Generate a slug only when none was provided, serializing candidates so
-- concurrent inserts receive distinct suffixes instead of racing the unique index.
create function private.set_product_slug()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  base_slug text;
  candidate_slug text;
  suffix integer := 2;
begin
  if new.slug is not null and pg_catalog.btrim(new.slug) <> '' then
    if new.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
      raise exception 'Product slug must use lowercase Latin letters, digits, and single hyphens.'
        using errcode = '22023';
    end if;

    perform pg_catalog.pg_advisory_xact_lock(
      74621805,
      pg_catalog.hashtext(new.slug)
    );

    if new.product_type = 'series' then
      perform pg_catalog.pg_advisory_xact_lock(
        74621806,
        pg_catalog.hashtext(new.slug)
      );
    end if;

    if new.product_type = 'series' and (
      exists (
        select 1
        from public.categories as categories
        where categories.slug = new.slug
      )
      or exists (
        select 1
        from public.editorial_collections as collections
        where collections.slug = new.slug
      )
    ) then
      raise exception 'Catalog slugs must be unique across categories, editorial collections, and series products.'
        using errcode = '23505';
    end if;

    return new;
  end if;

  base_slug := coalesce(private.slugify_text(new.title), 'product');
  candidate_slug := base_slug;

  loop
    perform pg_catalog.pg_advisory_xact_lock(
      74621805,
      pg_catalog.hashtext(candidate_slug)
    );

    if new.product_type = 'series' then
      perform pg_catalog.pg_advisory_xact_lock(
        74621806,
        pg_catalog.hashtext(candidate_slug)
      );
    end if;

    exit when not exists (
      select 1
      from public.products as existing
      where existing.slug = candidate_slug
        and existing.id is distinct from new.id
    ) and (
      new.product_type <> 'series'
      or not exists (
        select 1
        from public.categories as categories
        where categories.slug = candidate_slug
        union all
        select 1
        from public.editorial_collections as collections
        where collections.slug = candidate_slug
      )
    );

    candidate_slug := base_slug || '-' || suffix::text;
    suffix := suffix + 1;
  end loop;

  new.slug := candidate_slug;
  return new;
end;
$$;

revoke all on function private.set_product_slug() from public, anon, authenticated;

create trigger products_generate_slug
  before insert or update of slug, product_type on public.products
  for each row execute function private.set_product_slug();

create trigger products_set_updated_at
  before update on public.products
  for each row execute function private.set_updated_at();

create index products_published_type_idx
  on public.products (product_type, slug)
  where is_published;

alter table public.products enable row level security;
revoke all on table public.products from public, anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

create policy "Public can read published products"
  on public.products for select
  to anon, authenticated
  using (is_published);

create policy "Admins can read all products"
  on public.products for select
  to authenticated
  using ((select private.is_store_admin()));

create policy "Admins can insert products"
  on public.products for insert
  to authenticated
  with check ((select private.is_store_admin()));

create policy "Admins can update products"
  on public.products for update
  to authenticated
  using ((select private.is_store_admin()))
  with check ((select private.is_store_admin()));

create policy "Admins can delete products"
  on public.products for delete
  to authenticated
  using ((select private.is_store_admin()));

grant usage on schema public to anon, authenticated;

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(btrim(slug)) > 0),
  parent_category_id uuid references public.categories (id) on delete restrict,
  name text not null check (length(btrim(name)) > 0),
  description text,
  image_path text check (image_path is null or length(btrim(image_path)) > 0),
  sort_order integer not null default 0 check (sort_order >= 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_cannot_parent_themselves
    check (parent_category_id is distinct from id)
);

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function private.set_updated_at();

create index categories_parent_order_idx
  on public.categories (parent_category_id, sort_order, slug);

create table public.editorial_collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(btrim(slug)) > 0),
  name text not null check (length(btrim(name)) > 0),
  description text,
  image_path text check (image_path is null or length(btrim(image_path)) > 0),
  sort_order integer not null default 0 check (sort_order >= 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger editorial_collections_set_updated_at
  before update on public.editorial_collections
  for each row execute function private.set_updated_at();

create index editorial_collections_published_order_idx
  on public.editorial_collections (sort_order, slug)
  where is_published;

-- Categories, editorial collections, and series products share the legacy
-- /collections/[slug] namespace, so shared advisory locks prevent collisions.
create function private.set_catalog_slug()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  base_slug text;
  candidate_slug text;
  suffix integer := 2;
begin
  if new.slug is not null and pg_catalog.btrim(new.slug) <> '' then
    if new.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' then
      raise exception 'Catalog slug must use lowercase Latin letters, digits, and single hyphens.'
        using errcode = '22023';
    end if;

    perform pg_catalog.pg_advisory_xact_lock(
      74621806,
      pg_catalog.hashtext(new.slug)
    );

    if tg_table_name = 'categories' then
      if exists (
        select 1
        from public.editorial_collections as collections
        where collections.slug = new.slug
      ) or exists (
        select 1
        from public.products as products
        where products.product_type = 'series'
          and products.slug = new.slug
      ) then
        raise exception 'Catalog slugs must be unique across categories, editorial collections, and series products.'
          using errcode = '23505';
      end if;
    elsif exists (
      select 1
      from public.categories as categories
      where categories.slug = new.slug
      union all
      select 1
      from public.products as products
      where products.product_type = 'series'
        and products.slug = new.slug
    ) then
      raise exception 'Catalog slugs must be unique across categories, editorial collections, and series products.'
        using errcode = '23505';
    end if;

    return new;
  end if;

  base_slug := coalesce(private.slugify_text(new.name), 'catalog-entry');
  candidate_slug := base_slug;

  loop
    perform pg_catalog.pg_advisory_xact_lock(
      74621806,
      pg_catalog.hashtext(candidate_slug)
    );

    if tg_table_name = 'categories' then
      exit when not exists (
        select 1
        from public.categories as existing
        where existing.slug = candidate_slug
          and existing.id is distinct from new.id
        union all
        select 1
        from public.editorial_collections as existing
        where existing.slug = candidate_slug
        union all
        select 1
        from public.products as existing
        where existing.product_type = 'series'
          and existing.slug = candidate_slug
      );
    else
      exit when not exists (
        select 1
        from public.editorial_collections as existing
        where existing.slug = candidate_slug
          and existing.id is distinct from new.id
        union all
        select 1
        from public.categories as existing
        where existing.slug = candidate_slug
        union all
        select 1
        from public.products as existing
        where existing.product_type = 'series'
          and existing.slug = candidate_slug
      );
    end if;

    candidate_slug := base_slug || '-' || suffix::text;
    suffix := suffix + 1;
  end loop;

  new.slug := candidate_slug;
  return new;
end;
$$;

revoke all on function private.set_catalog_slug() from public, anon, authenticated;

create trigger categories_generate_slug
  before insert or update of slug on public.categories
  for each row execute function private.set_catalog_slug();

create trigger editorial_collections_generate_slug
  before insert or update of slug on public.editorial_collections
  for each row execute function private.set_catalog_slug();

create function private.prevent_category_cycles()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.parent_category_id is null then
    return new;
  end if;

  -- Serialize hierarchy changes so concurrent updates cannot create a cycle.
  perform pg_advisory_xact_lock(74621804, 1);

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

create trigger categories_prevent_cycles
  before insert or update of parent_category_id on public.categories
  for each row execute function private.prevent_category_cycles();

alter table public.categories enable row level security;
revoke all on table public.categories from public, anon, authenticated;
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

create policy "Public can read published categories"
  on public.categories for select
  to anon, authenticated
  using (is_published);

create policy "Admins can read all categories"
  on public.categories for select
  to authenticated
  using ((select private.is_store_admin()));

create policy "Admins can insert categories"
  on public.categories for insert
  to authenticated
  with check ((select private.is_store_admin()));

create policy "Admins can update categories"
  on public.categories for update
  to authenticated
  using ((select private.is_store_admin()))
  with check ((select private.is_store_admin()));

create policy "Admins can delete categories"
  on public.categories for delete
  to authenticated
  using ((select private.is_store_admin()));

alter table public.editorial_collections enable row level security;
revoke all on table public.editorial_collections from public, anon, authenticated;
grant select on public.editorial_collections to anon, authenticated;
grant insert, update, delete on public.editorial_collections to authenticated;

create policy "Public can read published editorial collections"
  on public.editorial_collections for select
  to anon, authenticated
  using (is_published);

create policy "Admins can read all editorial collections"
  on public.editorial_collections for select
  to authenticated
  using ((select private.is_store_admin()));

create policy "Admins can insert editorial collections"
  on public.editorial_collections for insert
  to authenticated
  with check ((select private.is_store_admin()));

create policy "Admins can update editorial collections"
  on public.editorial_collections for update
  to authenticated
  using ((select private.is_store_admin()))
  with check ((select private.is_store_admin()));

create policy "Admins can delete editorial collections"
  on public.editorial_collections for delete
  to authenticated
  using ((select private.is_store_admin()));

create table public.category_products (
  category_id uuid not null
    references public.categories (id) on delete cascade,
  product_id uuid not null
    references public.products (id) on delete cascade,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  primary key (category_id, product_id)
);

create index category_products_product_id_idx
  on public.category_products (product_id);

create index category_products_order_idx
  on public.category_products (category_id, sort_order, product_id);

alter table public.category_products enable row level security;
revoke all on table public.category_products from public, anon, authenticated;
grant select on public.category_products to anon, authenticated;
grant insert, update, delete on public.category_products to authenticated;

create policy "Public can read published category products"
  on public.category_products for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.categories as categories
      join public.products as products on products.id = category_products.product_id
      where categories.id = category_products.category_id
        and categories.is_published
        and products.is_published
    )
  );

create policy "Admins can read all category products"
  on public.category_products for select
  to authenticated
  using ((select private.is_store_admin()));

create policy "Admins can insert category products"
  on public.category_products for insert
  to authenticated
  with check ((select private.is_store_admin()));

create policy "Admins can update category products"
  on public.category_products for update
  to authenticated
  using ((select private.is_store_admin()))
  with check ((select private.is_store_admin()));

create policy "Admins can delete category products"
  on public.category_products for delete
  to authenticated
  using ((select private.is_store_admin()));

create table public.editorial_collection_products (
  editorial_collection_id uuid not null
    references public.editorial_collections (id) on delete cascade,
  product_id uuid not null
    references public.products (id) on delete cascade,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now(),
  primary key (editorial_collection_id, product_id)
);

create index editorial_collection_products_product_id_idx
  on public.editorial_collection_products (product_id);

create index editorial_collection_products_order_idx
  on public.editorial_collection_products (editorial_collection_id, sort_order, product_id);

alter table public.editorial_collection_products enable row level security;
revoke all on table public.editorial_collection_products from public, anon, authenticated;
grant select on public.editorial_collection_products to anon, authenticated;
grant insert, update, delete on public.editorial_collection_products to authenticated;

create policy "Public can read published editorial collection products"
  on public.editorial_collection_products for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.editorial_collections as collections
      join public.products as products
        on products.id = editorial_collection_products.product_id
      where collections.id = editorial_collection_products.editorial_collection_id
        and collections.is_published
        and products.is_published
    )
  );

create policy "Admins can read all editorial collection products"
  on public.editorial_collection_products for select
  to authenticated
  using ((select private.is_store_admin()));

create policy "Admins can insert editorial collection products"
  on public.editorial_collection_products for insert
  to authenticated
  with check ((select private.is_store_admin()));

create policy "Admins can update editorial collection products"
  on public.editorial_collection_products for update
  to authenticated
  using ((select private.is_store_admin()))
  with check ((select private.is_store_admin()));

create policy "Admins can delete editorial collection products"
  on public.editorial_collection_products for delete
  to authenticated
  using ((select private.is_store_admin()));

-- Centralize the derived selling price and unavailable-badge behavior without
-- storing a duplicate discounted price on the product row.
create view public.storefront_products
with (security_invoker = true)
as
select
  products.id,
  products.slug,
  products.product_type,
  products.title,
  products.description,
  products.author,
  products.publication_year,
  products.page_count,
  products.base_price_yer,
  products.discount_percent,
  round(
    products.base_price_yer::numeric * (100 - products.discount_percent) / 100
  )::bigint as final_price_yer,
  products.is_available,
  case
    when products.is_available then products.promo_badge_label
    else null
  end as promo_badge_label,
  products.cover_path,
  products.is_published,
  products.created_at,
  products.updated_at
from public.products as products;

revoke all on public.storefront_products from public;
grant select on public.storefront_products to anon, authenticated;

-- Public bucket: covers can be rendered by their public URLs. Only admins can
-- upload, replace, or delete objects; SELECT policy permits admin listing.
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'rofof-covers',
  'rofof-covers',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']::text[]
)
on conflict (id) do update
set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins can list storefront covers"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'rofof-covers'
    and (select private.is_store_admin())
  );

create policy "Admins can upload storefront covers"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'rofof-covers'
    and (select private.is_store_admin())
  );

create policy "Admins can update storefront covers"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'rofof-covers'
    and (select private.is_store_admin())
  )
  with check (
    bucket_id = 'rofof-covers'
    and (select private.is_store_admin())
  );

create policy "Admins can delete storefront covers"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'rofof-covers'
    and (select private.is_store_admin())
  );

comment on table public.products is
  'Books and series as independent single-cover products. Series are not related to component books.';
comment on table public.categories is
  'Hierarchical product taxonomy. Products may be assigned directly to any category, including parent categories.';
comment on column public.categories.parent_category_id is
  'Optional parent category used to represent the taxonomy hierarchy.';
comment on table public.category_products is
  'Product-to-category assignments, kept separate from editorial collection membership.';
comment on table public.editorial_collections is
  'Manager-curated, non-hierarchical lists of products with independent descriptions and ordering.';
comment on table public.editorial_collection_products is
  'Manually ordered product membership for editorial collections.';
comment on column public.products.discount_percent is
  'Optional manager-entered discount percentage from 0 to 100. Final price is derived in storefront_products.';
comment on column public.products.author is
  'Optional author name for both books and series.';
comment on table private.admin_users is
  'Trusted administrator allowlist. Add the first row through a privileged database session after creating the Auth user.';
comment on view public.storefront_products is
  'RLS-invoker storefront projection with rounded final price and promotional badges suppressed for unavailable products.';
