# ROFOF BOOK

An Arabic-language online bookstore built with Next.js, React, and TypeScript, with right-to-left (RTL) layout support.

## Project status

The storefront currently uses in-repository demo data for its catalog, homepage content, and settings. Cart and wishlist state are persisted in the user's browser. The Supabase CLI is maintained as a repository-level development tool; the application is not connected to Supabase.

## Prerequisites

- Node.js 20.9 or later.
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
- [Admin requirements](docs/admin-requirements.md) — planned product badge and availability behavior.

## Configuration and secrets

There is currently no `.env` file, and the storefront does not require environment variables to run locally. Do not put API keys, passwords, or other secrets in source code or documentation.
