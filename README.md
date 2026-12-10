# ROFOF BOOK

An Arabic-language online bookstore built with Next.js, React, and TypeScript, with right-to-left (RTL) layout support.

## Project status

The storefront uses demo data for homepage editorial content and settings. When Supabase environment variables are configured, published products, categories, and editorial collections are read from the development or deployment database. Published collections with images appear as image-only links on the homepage, and their detail pages list the assigned products. Demo categories and collections remain available until their corresponding database tables have published rows. Cart and wishlist state are persisted in the user's browser.

The admin panel uses Supabase Auth and the existing `private.admin_users` allowlist. There is no public admin sign-up. Administrators can list, search, create, and edit books and series, upload covers, and control publication, availability, price, discount, and badge fields. Category and editorial-collection management, orders, and inventory quantities are not implemented. To test admin access, create an Auth user from the Supabase Dashboard, then allowlist that user's UUID in `private.admin_users`:

```sql
insert into private.admin_users (user_id)
values ('<auth-user-uuid>'::uuid)
on conflict (user_id) do nothing;
```

Do not add an admin secret or service-role key to the storefront environment. Product covers are uploaded to the existing `rofof-covers` bucket; accepted formats are JPG, PNG, and WebP, up to 2 MiB.

## Prerequisites

- Node.js 22 or later.
- npm.

The repository has separate npm projects and lockfiles: the repository root manages the Supabase CLI, while `storefront/` manages the Next.js application. Run `npm ci` in the directory for the project whose dependencies you need to install.

## Supabase CLI

Install the pinned CLI dependency from the repository root:

```bash
npm ci
npm exec supabase -- --version
```

The Supabase project configuration is in `supabase/config.jsonc`. Run Supabase CLI commands from the repository root so the CLI uses this configuration.

## Run the storefront locally

From the repository root:

```bash
cd storefront
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To enable the Supabase-backed catalog, copy `storefront/.env.example` to `storefront/.env.local` and set the development project's URL and publishable key. Without those variables, product, category, and collection pages use demo data. Never use a Supabase secret or service-role key in the storefront.

## Checks and production build

Run these commands from the repository root; the first command enters the application directory:

```bash
cd storefront
npm run lint
npx tsc --noEmit
npm run build
```

After a successful production build, start the app from `storefront/`:

```bash
cd storefront
npm run start
```

There is currently no dedicated `typecheck` script in `storefront/package.json`; use `npx tsc --noEmit` to check TypeScript without emitting build files.

## Repository structure

- `package.json` and `package-lock.json` — root-level Supabase CLI tooling.
- `storefront/` — Next.js application, its own dependencies and lockfile, and app-specific source.
- `supabase/config.jsonc` and `supabase/.gitignore` — Supabase project configuration and local CLI ignore rules.
- `docs/` — project architecture, requirements, and development documentation.
- `.github/workflows/` — CI checks, which run from `storefront/`.

## Documentation

- [Architecture guide](docs/architecture.md) — application structure, data flow, and database boundary.
- [Admin requirements](docs/admin-requirements.md) — current product-management scope and remaining admin work.

## Configuration and secrets

The storefront can run with demo data without environment variables. Supabase-backed product details require `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; these public values are intended for the browser-facing Data API and are constrained by database grants and RLS. Do not put database passwords, secret keys, or service-role keys in source code or documentation.
